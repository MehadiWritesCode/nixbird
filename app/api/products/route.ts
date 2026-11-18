/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { NextRequest, NextResponse } from "next/server";
import {
  searchProducts,
  getProductsByDepartmentAndGender,
  getProductsByCategory,
  getAllProductsPaginated,
} from "@/lib/queries/products";
import { Gender } from "@/lib/queries/categories";

// ─── Constants ────────────────────────────────────────────────────────────────

const VALID_GENDERS = new Set<Gender>(["men", "women"]);
const MAX_LIMIT = 50;
const MIN_LIMIT = 1;
const DEFAULT_LIMIT = 20;
const DEFAULT_PAGE = 1;
const MAX_QUERY_LEN = 200;

/** Only lowercase letters, digits, hyphens — no traversal, no injection */
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function parsePositiveInt(raw: string | null, fallback: number): number {
  if (raw === null) return fallback;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function errorResponse(
  message: string,
  code: string,
  status: 400 | 404 | 405 | 500,
): NextResponse {
  return NextResponse.json({ error: { message, code } }, { status });
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;

  // ── Common params ──────────────────────────────────────────────────────────
  const page = parsePositiveInt(searchParams.get("page"), DEFAULT_PAGE);
  const limit = clamp(
    parsePositiveInt(searchParams.get("limit"), DEFAULT_LIMIT),
    MIN_LIMIT,
    MAX_LIMIT,
  );

  // ══════════════════════════════════════════════════════════════════════════
  // MODE 1 — Search
  // ══════════════════════════════════════════════════════════════════════════
  const rawQuery = searchParams.get("q") ?? "";
  const query = rawQuery.trim();

  if (query) {
    if (query.length > MAX_QUERY_LEN) {
      return errorResponse(
        `Search query must be ${MAX_QUERY_LEN} characters or fewer.`,
        "QUERY_TOO_LONG",
        400,
      );
    }

    try {
      const products = await searchProducts(query);
      return NextResponse.json(products, {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      });
    } catch (err) {
      console.error("[GET /api/products] searchProducts error:", err);
      return errorResponse(
        "An unexpected error occurred. Please try again later.",
        "INTERNAL_ERROR",
        500,
      );
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // MODE 2 — Shop All (no department/gender filter)
  // ══════════════════════════════════════════════════════════════════════════
  if (searchParams.get("all") === "true") {
    try {
      const result = await getAllProductsPaginated(page, limit);
      return NextResponse.json(
        { products: result.products, count: result.count, page, limit },
        {
          headers: {
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600",
          },
        },
      );
    } catch (err) {
      console.error("[GET /api/products] getAllProductsPaginated error:", err);
      return errorResponse(
        "An unexpected error occurred. Please try again later.",
        "INTERNAL_ERROR",
        500,
      );
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // MODE 3 — Paginated listing by department/gender
  // ══════════════════════════════════════════════════════════════════════════
  const department = searchParams.get("department")?.toLowerCase().trim() ?? "";
  const rawGender = searchParams.get("gender")?.toLowerCase().trim() ?? "";

  if (rawGender) {
    if (!VALID_GENDERS.has(rawGender as Gender)) {
      return errorResponse(
        `Invalid gender. Must be one of: ${[...VALID_GENDERS].join(", ")}.`,
        "INVALID_GENDER",
        400,
      );
    }

    const gender = rawGender as Gender;

    if (department && !SLUG_RE.test(department)) {
      return errorResponse(
        "Invalid department slug. Use only lowercase letters, digits, and hyphens.",
        "INVALID_DEPARTMENT",
        400,
      );
    }

    const rawCategory = searchParams.get("category");
    let category: string | undefined;

    if (rawCategory !== null) {
      const trimmed = rawCategory.trim().toLowerCase();
      if (trimmed && !SLUG_RE.test(trimmed)) {
        return errorResponse(
          "Invalid category slug. Use only lowercase letters, digits, and hyphens.",
          "INVALID_CATEGORY",
          400,
        );
      }
      category = trimmed || undefined;
    }

    try {
      const result = category
        ? await getProductsByCategory(department, gender, category, page, limit)
        : await getProductsByDepartmentAndGender(
            department,
            gender,
            page,
            limit,
          );

      return NextResponse.json(
        { products: result.products, count: result.count, page, limit },
        {
          headers: {
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600",
          },
        },
      );
    } catch (err) {
      console.error("[GET /api/products] listing error:", err);
      return errorResponse(
        "An unexpected error occurred. Please try again later.",
        "INTERNAL_ERROR",
        500,
      );
    }
  }

  // No recognised mode → empty but valid response
  return NextResponse.json([]);
}

// All mutating methods → 405
export function POST() {
  return errorResponse("Method not allowed.", "METHOD_NOT_ALLOWED", 405);
}
export { POST as PUT, POST as PATCH, POST as DELETE };
