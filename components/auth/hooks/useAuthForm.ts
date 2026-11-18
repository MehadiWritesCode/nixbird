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

import { useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { TurnstileStatus } from "./useTurnstile";

export type AuthStep = "idle" | "sent";

interface UseAuthFormProps {
  callbackUrl: string;
  turnstileStatus: TurnstileStatus;
  ensureToken: () => Promise<string | null>;
  resetTurnstile: () => void;
}

// Prevents open redirect by ensuring callbackUrl is always same-origin.
function getSafeCallbackUrl(url: string): string {
  try {
    if (url.startsWith("/") && !url.startsWith("//")) return url;
    const parsed = new URL(url);
    if (parsed.origin === window.location.origin)
      return parsed.pathname + parsed.search;
  } catch {
    // invalid URL — fall through to default
  }
  return "/account/profile";
}

export function useAuthForm({
  callbackUrl,
  turnstileStatus,
  ensureToken,
  resetTurnstile,
}: UseAuthFormProps) {
  const [step, setStep] = useState<AuthStep>("idle");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const supabase = createClient();

  // Disables the resend button for the given duration and counts down visibly
  const startCooldown = useCallback((seconds = 60) => {
    setResendCooldown(seconds);
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  // Initiates Google OAuth and redirects back to the original callbackUrl on success
  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError("");
    const safeCallback = getSafeCallbackUrl(callbackUrl); //  validated
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?callbackUrl=${encodeURIComponent(safeCallback)}`,
      },
    });
    if (error) {
      setError(error.message);
      setGoogleLoading(false);
    }
  };

  // Ensures a valid Turnstile token exists before POSTing the magic link request
  const sendMagicLink = useCallback(async (): Promise<boolean> => {
    const token = await ensureToken();

    if (!token) {
      setError(
        turnstileStatus === "error"
          ? "Security check failed. Please refresh the page and try again."
          : "Security check timed out. Please try again.",
      );
      resetTurnstile();
      return false;
    }

    const safeCallback = getSafeCallbackUrl(callbackUrl); //  validated

    const res = await fetch("/api/auth/magic-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim(),
        turnstileToken: token,
        callbackUrl: safeCallback,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Something went wrong. Please try again.");
      resetTurnstile();
      return false;
    }

    return true;
  }, [ensureToken, email, callbackUrl, turnstileStatus, resetTurnstile]);

  // Sends the magic link on form submit and advances to the "sent" step on success
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || loading) return;
    setLoading(true);
    setError("");
    const ok = await sendMagicLink();
    if (ok) {
      setStep("sent");
      startCooldown();
      resetTurnstile();
    }
    setLoading(false);
  };

  // Resends the magic link once the cooldown expires
  const handleResend = async () => {
    if (resendCooldown > 0 || loading) return;
    setLoading(true);
    setError("");
    const ok = await sendMagicLink();
    if (ok) startCooldown();
    setLoading(false);
  };

  // Returns to the email input step and resets all transient state
  const handleBack = () => {
    setStep("idle");
    setError("");
    resetTurnstile();
  };

  return {
    step,
    email,
    setEmail,
    loading,
    googleLoading,
    error,
    setError,
    resendCooldown,
    handleGoogleLogin,
    handleSubmit,
    handleResend,
    handleBack,
  };
}
