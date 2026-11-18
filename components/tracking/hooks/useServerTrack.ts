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

import { useCallback } from "react";
import { v4 as uuidv4 } from "uuid";

export type CAPIEventName =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Purchase"
  | "Lead"
  | "CompleteRegistration"
  | "Search";

interface TrackOptions {
  customData?: {
    value?: number;
    currency?: string;
    contentIds?: string[];
    contentName?: string;
    contentType?: string;
    contents?: { id: string; quantity: number; itemPrice?: number }[];
    numItems?: number;
    orderId?: string;
    searchString?: string;
  };
  userData?: {
    email?: string;
    phone?: string;
    firstName?: string;
    lastName?: string;
    externalId?: string;
  };
}

function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match?.[2];
}

export function useServerTrack() {
  const track = useCallback(
    async (eventName: CAPIEventName, options: TrackOptions = {}) => {
      const eventId = uuidv4();

      try {
        await fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventName,
            eventId,
            eventSourceUrl:
              typeof window !== "undefined" ? window.location.href : "",
            userData: {
              ...options.userData,
              fbc: getCookie("_fbc"),
              fbp: getCookie("_fbp"),
            },
            customData: options.customData,
          }),
        });
      } catch (err) {
        console.warn("[CAPI] Failed:", err);
      }
    },
    [],
  );

  return { track };
}
