"use client";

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

import Image from "next/image";
import Link from "next/link";
import {
  Copy,
  Check,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import { AdminProduct } from "@/lib/queries/admin";
import { ROUTES } from "@/constants/routes";
import type { ProductHandlers, Variant } from "../types/adminProduct";
import VariantPanel from "./VariantsPanel";

// ── ActionButtons ────────────────────────────────────────────────────────────
export function ActionButtons({
  product,
  handlers,
}: {
  product: AdminProduct;
  handlers: ProductHandlers;
}) {
  const { handleToggleActive, handleDelete, togglingId, deletingId } = handlers;

  const departmentSlug = product.categories?.departments?.slug;
  const gender = product.categories?.gender;
  const categorySlug = product.categories?.slug;

  const productHref =
    departmentSlug && gender && categorySlug
      ? ROUTES.product(departmentSlug, gender, categorySlug, product.slug)
      : null;

  return (
    <div className="flex items-center gap-1">
      {productHref ? (
        <Link
          href={productHref}
          target="_blank"
          className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors"
          title="View"
        >
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
        </Link>
      ) : (
        <span
          className="w-8 h-8 flex items-center justify-center text-stone-200 cursor-not-allowed"
          title="Category not fully configured"
        >
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
        </span>
      )}
      <button
        onClick={() =>
          handleToggleActive(product.id, product.is_active ?? true)
        }
        disabled={togglingId === product.id}
        className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors disabled:opacity-40"
        title={product.is_active ? "Hide" : "Show"}
      >
        {product.is_active ? (
          <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} />
        ) : (
          <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
        )}
      </button>
      <Link
        href={`/admin/products/${product.id}/edit`}
        className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors"
        title="Edit"
      >
        <Edit className="w-3.5 h-3.5" strokeWidth={1.5} />
      </Link>
      <button
        onClick={() => handleDelete(product.id, product.name)}
        disabled={deletingId === product.id}
        className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-sm transition-colors disabled:opacity-40"
        title="Delete"
      >
        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
      </button>
    </div>
  );
}

// ── ProductCard (mobile) ─────────────────────────────────────────────────────
export function ProductCard({
  product,
  handlers,
}: {
  product: AdminProduct;
  handlers: ProductHandlers;
}) {
  const {
    copiedId,
    copyToClipboard,
    expandedId,
    setExpandedId,
    editingVariant,
    setEditingVariant,
    handleDeleteVariant,
    handleUpdateVariantStock,
  } = handlers;
  const variants = (product.product_variants ?? []) as Variant[];
  const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
  const isExpanded = expandedId === product.id;

  return (
    <div className="bg-white border border-stone-200 p-4">
      {/* Top */}
      <div className="flex items-start gap-3">
        <div className="relative w-12 h-14 bg-stone-100 shrink-0 overflow-hidden">
          {product.images?.[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover"
              sizes="48px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-[8px] text-stone-300">IMG</span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-[13px] text-stone-800 font-medium tracking-wide line-clamp-1">
            {product.name}
          </p>
          <p className="text-[11px] text-stone-400 capitalize mt-0.5">
            {product.categories?.name ?? "—"}
          </p>
          <div className="flex items-center gap-1 mt-1">
            <p className="text-[10px] text-stone-400 font-mono">
              {product.id.slice(0, 6)}...{product.id.slice(-4)}
            </p>
            <button
              onClick={() => copyToClipboard(product.id)}
              className={`w-5 h-5 flex items-center justify-center rounded-sm transition-colors ${copiedId === product.id ? "text-black" : "text-stone-400 hover:text-stone-700"}`}
            >
              {copiedId === product.id ? (
                <Check className="w-3 h-3" strokeWidth={1.5} />
              ) : (
                <Copy className="w-3 h-3" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        <button
          onClick={() => setExpandedId(isExpanded ? null : product.id)}
          className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors shrink-0"
        >
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
            strokeWidth={1.5}
          />
        </button>
      </div>

      {/* Middle */}
      <div className="flex items-center gap-3 mt-3 flex-wrap">
        <div>
          <span className="text-[13px] font-medium text-stone-700">
            ৳{product.price.toLocaleString()}
          </span>
          {product.discount_price && (
            <span className="text-[11px] text-stone-400 line-through ml-1.5">
              ৳{product.discount_price.toLocaleString()}
            </span>
          )}
        </div>
        <span
          className={`text-[12px] font-medium ${totalStock > 0 ? "text-emerald-600" : "text-red-500"}`}
        >
          {totalStock} in stock
        </span>
        <span className="text-[11px] text-stone-400">
          {variants.length} variant{variants.length !== 1 ? "s" : ""}
        </span>
        <span
          className={`text-[10px] tracking-[0.08em] uppercase px-2 py-1 rounded-sm ${product.is_active ? "bg-emerald-50 text-emerald-600" : "bg-stone-100 text-stone-400"}`}
        >
          {product.is_active ? "Active" : "Hidden"}
        </span>
      </div>

      {/* Bottom */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-stone-100">
        <ActionButtons product={product} handlers={handlers} />
      </div>

      {isExpanded && (
        <VariantPanel
          product={product}
          editingVariant={editingVariant}
          setEditingVariant={setEditingVariant}
          handleDeleteVariant={handleDeleteVariant}
          handleUpdateVariantStock={handleUpdateVariantStock}
        />
      )}
    </div>
  );
}
