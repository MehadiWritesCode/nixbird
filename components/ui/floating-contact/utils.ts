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

import type { CartItem } from "@/store/cartStore";
import {
  BUTTON_SIZE,
  EDGE_MARGIN,
  WHATSAPP_NUMBER,
  type Side,
  type PageContext,
} from "./types";

// ─── Responsive Helpers ───────────────────────────────────────────────────────

export function isMobile() {
  if (typeof window === "undefined") return false;
  return window.innerWidth <= 480;
}

export function getChatWidth() {
  if (typeof window === "undefined") return 340;
  return window.innerWidth <= 480 ? window.innerWidth - EDGE_MARGIN * 2 : 340;
}

export function getChatHeight() {
  if (typeof window === "undefined") return 520;
  return window.innerWidth <= 480
    ? Math.min(520, window.innerHeight - 120)
    : 520;
}

// ─── Snap Helpers ─────────────────────────────────────────────────────────────

export function getSnapX(side: Side) {
  return side === "right"
    ? window.innerWidth - BUTTON_SIZE - EDGE_MARGIN
    : EDGE_MARGIN;
}

export function getClampedY(y: number) {
  return Math.min(
    Math.max(y, EDGE_MARGIN),
    window.innerHeight - BUTTON_SIZE - EDGE_MARGIN,
  );
}

// ─── WhatsApp Message Builder ─────────────────────────────────────────────────

export function buildWhatsAppUrl(
  pageContext: PageContext,
  cartItems: CartItem[],
  cartTotal: number,
): string {
  let message = "";

  switch (pageContext.type) {
    case "home":
      message =
        "Hi Nixbird! 👋 I'd like to know more about your products and collections.";
      break;

    case "product":
      if (pageContext.product) {
        message =
          `Hi Nixbird! 👋 I'm interested in this product:\n\n` +
          `*${pageContext.product.name}*\n` +
          (pageContext.product.price
            ? `Price: ৳${pageContext.product.price.toLocaleString()}\n`
            : "") +
          `Link: ${pageContext.product.url}\n\nCould you please give me more details?`;
      } else {
        message = "Hi Nixbird! 👋 I'd like to know more about this product.";
      }
      break;

    case "cart":
      if (cartItems.length > 0) {
        const itemLines = cartItems
          .map(
            (i: CartItem) =>
              `• ${i.name} (${i.size}, ${i.color}) x${i.quantity} = ৳${(i.price * i.quantity).toLocaleString()}`,
          )
          .join("\n");
        message = `Hi Nixbird! 👋 I have some items in my cart and need help:\n\n*My Cart:*\n${itemLines}\n\n*Total: ৳${cartTotal.toLocaleString()}*\n\nCould you assist me?`;
      } else {
        message = "Hi Nixbird! 👋 I need help with my cart. Can you assist me?";
      }
      break;

    case "checkout":
      if (cartItems.length > 0) {
        const itemLines = cartItems
          .map(
            (i: CartItem) =>
              `• ${i.name} (${i.size}, ${i.color}) x${i.quantity} = ৳${(i.price * i.quantity).toLocaleString()}`,
          )
          .join("\n");
        message = `Hi Nixbird! 👋 I need help completing my order:\n\n*Order Items:*\n${itemLines}\n\n*Total: ৳${cartTotal.toLocaleString()}*\n\nPlease help me with the checkout process.`;
      } else {
        message =
          "Hi Nixbird! 👋 I need help completing my checkout. Can you assist me?";
      }
      break;

    case "wishlist":
      message =
        "Hi Nixbird! 👋 I have some items in my wishlist I'd like to ask about.";
      break;

    default:
      message = "Hi Nixbird! 👋 I need some help. Could you assist me?";
  }

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
