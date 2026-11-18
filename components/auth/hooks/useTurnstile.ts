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

import { useState, useRef, useCallback } from "react";
import { TurnstileInstance } from "@marsidev/react-turnstile";

export type TurnstileStatus =
  | "loading"
  | "verifying"
  | "solved"
  | "error"
  | "expired";

export function useTurnstile() {
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileStatus>("loading");

  // Holds the current Turnstile token and a pending resolver for async token waits
  const tokenRef = useRef<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance>(null);
  const pendingResolve = useRef<((token: string | null) => void) | null>(null);

  // Stores the token and resolves any pending promise waiting for it
  const handleTurnstileSuccess = useCallback((token: string) => {
    tokenRef.current = token;
    setTurnstileStatus("solved");
    pendingResolve.current?.(token);
    pendingResolve.current = null;
  }, []);

  // Clears the token and resolves the pending promise with null on widget error
  const handleTurnstileError = useCallback(() => {
    tokenRef.current = null;
    setTurnstileStatus("error");
    pendingResolve.current?.(null);
    pendingResolve.current = null;
  }, []);

  // Clears the expired token and resets the widget to re-verify automatically
  const handleTurnstileExpire = useCallback(() => {
    tokenRef.current = null;
    setTurnstileStatus("expired");
    pendingResolve.current?.(null);
    pendingResolve.current = null;
    setTimeout(() => {
      turnstileRef.current?.reset();
      setTurnstileStatus("verifying");
    }, 300);
  }, []);

  // Remounts the Turnstile widget from scratch by bumping its key
  const resetTurnstile = useCallback(() => {
    tokenRef.current = null;
    pendingResolve.current = null;
    setTurnstileStatus("loading");
    setTurnstileKey((k) => k + 1);
  }, []);

  // Returns the token immediately if available, otherwise waits up to 12s for Turnstile to solve
  const ensureToken = useCallback((): Promise<string | null> => {
    if (tokenRef.current) return Promise.resolve(tokenRef.current);
    if (turnstileStatus === "error") return Promise.resolve(null);

    if (turnstileStatus !== "verifying") {
      turnstileRef.current?.reset();
      setTurnstileStatus("verifying");
    }

    return new Promise((resolve) => {
      const done = (token: string | null) => {
        clearTimeout(timer);
        resolve(token);
      };
      pendingResolve.current = done;
      const timer = setTimeout(() => {
        if (pendingResolve.current === done) {
          pendingResolve.current = null;
          resolve(null);
        }
      }, 12_000);
    });
  }, [turnstileStatus]);

  return {
    turnstileKey,
    turnstileStatus,
    turnstileRef,
    tokenRef,
    handleTurnstileSuccess,
    handleTurnstileError,
    handleTurnstileExpire,
    resetTurnstile,
    ensureToken,
  };
}
