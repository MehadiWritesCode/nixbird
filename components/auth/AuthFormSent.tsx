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

import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { TurnstileStatus } from "./hooks/useTurnstile";

interface AuthFormSentProps {
  email: string;
  loading: boolean;
  error: string;
  resendCooldown: number;
  turnstileStatus: TurnstileStatus;
  onResend: () => void;
  onBack: () => void;
}

export default function AuthFormSent({
  email,
  loading,
  error,
  resendCooldown,
  turnstileStatus,
  onResend,
  onBack,
}: AuthFormSentProps) {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <CheckCircle className="w-10 h-10 text-stone-500" strokeWidth={1} />

      <div className="flex flex-col gap-1.5">
        <p className="text-[13px] text-stone-800 tracking-wide">
          We sent a magic link to
        </p>
        <p className="text-[14px] font-medium text-stone-900 tracking-wide">
          {email}
        </p>
        <p className="text-[12px] text-stone-500 tracking-wide mt-1">
          Click the link in your email to continue.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2">
          <AlertCircle
            className="w-3.5 h-3.5 text-red-400 mt-0.5 shrink-0"
            strokeWidth={1.5}
          />
          <p className="text-[12px] text-red-500 tracking-wide">{error}</p>
        </div>
      )}

      <div className="flex flex-col items-center gap-3 w-full">
        {/* Resend button — disabled during cooldown or while loading */}
        <button
          onClick={onResend}
          disabled={
            resendCooldown > 0 || loading || turnstileStatus === "error"
          }
          className="text-[11px] tracking-[0.12em] uppercase text-stone-500 hover:text-stone-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? (
            <Loader2
              className="w-3.5 h-3.5 animate-spin inline"
              strokeWidth={1.5}
            />
          ) : resendCooldown > 0 ? (
            `Resend in ${resendCooldown}s`
          ) : (
            "Resend email"
          )}
        </button>

        <button
          onClick={onBack}
          className="text-[11px] tracking-[0.1em] uppercase text-stone-400 hover:text-stone-800 transition-colors"
        >
          ← Use different email
        </button>
      </div>
    </div>
  );
}
