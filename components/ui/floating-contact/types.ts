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

// ─── Config ───────────────────────────────────────────────────────────────────

export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "8801724953889";

export const BUTTON_SIZE = 56;
export const EDGE_MARGIN = 16;
export const DRAG_THRESHOLD = 6;

export type Side = "left" | "right";

// ─── Robot Mood Types ─────────────────────────────────────────────────────────

export type RouteMood = "wave" | "happy" | "excited" | "love" | "cool" | "idle";
export type InteractionMood =
  | "shy"
  | "jump"
  | "sorry"
  | "caring"
  | "peek"
  | null;
export type Mood = RouteMood | "shy" | "jump" | "sorry" | "caring" | "peek";

// ─── Robot Theme ──────────────────────────────────────────────────────────────

export const T = {
  body: "#FFFFFF",
  bodyDark: "#F5F4F2",
  stroke: "#1A1A1A",
  strokeLight: "#D4D2CE",
  eye: "#1A1A1A",
  eyeWhite: "#FFFFFF",
};

// ─── Page Context ─────────────────────────────────────────────────────────────

export type PageType =
  | "home"
  | "product"
  | "checkout"
  | "cart"
  | "wishlist"
  | "hidden"
  | "default";

export interface ProductContext {
  name: string;
  url: string;
  price?: number;
}

export interface PageContext {
  type: PageType;
  product?: ProductContext;
}
