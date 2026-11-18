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

import { Mail, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { TurnstileStatus } from "./hooks/useTurnstile";

interface AuthFormIdleProps {
  email: string;
  setEmail: (val: string) => void;
  loading: boolean;
  googleLoading: boolean;
  error: string;
  setError: (val: string) => void;
  turnstileStatus: TurnstileStatus;
  resetTurnstile: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onGoogleLogin: () => void;
}

export default function AuthFormIdle({
  email,
  setEmail,
  loading,
  googleLoading,
  error,
  setError,
  turnstileStatus,
  resetTurnstile,
  onSubmit,
  onGoogleLogin,
}: AuthFormIdleProps) {
  // Keeps the submit button disabled until Turnstile is solved and email is filled
  const isSubmitDisabled =
    loading || turnstileStatus === "error" || !email.trim();

  // Renders the correct submit button content based on loading and Turnstile state
  const getButtonContent = () => {
    if (loading) {
      return <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />;
    }
    if (turnstileStatus === "loading" || turnstileStatus === "verifying") {
      return (
        <>
          <Loader2
            className="w-3.5 h-3.5 animate-spin opacity-60"
            strokeWidth={1.5}
          />
          <span>Verifying...</span>
        </>
      );
    }
    return (
      <>
        Continue with Email
        <ArrowRight
          className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
          strokeWidth={1.5}
        />
      </>
    );
  };

  return (
    <>
      {/* Google OAuth button */}
      <button
        onClick={onGoogleLogin}
        disabled={googleLoading}
        className="w-full flex items-center justify-center gap-3 border border-stone-200 py-3.5 text-[13px] text-stone-600 hover:bg-stone-50 hover:border-stone-300 transition-all duration-200 mb-5 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {googleLoading ? (
          <Loader2
            className="w-4 h-4 animate-spin text-stone-400"
            strokeWidth={1.5}
          />
        ) : (
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
        )}
        Continue with Google
      </button>

      <div className="flex items-center gap-3 mb-5">
        <div className="flex-1 h-px bg-stone-200" />
        <span className="text-[11px] tracking-[0.1em] uppercase text-stone-300">
          or
        </span>
        <div className="flex-1 h-px bg-stone-200" />
      </div>

      {/* Email magic link form */}
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <div>
          <label
            htmlFor="auth-email"
            className="text-[10px] tracking-[0.16em] uppercase text-stone-500 font-medium block mb-2"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-300"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={() => setError("")}
              placeholder="your@email.com"
              autoComplete="email"
              required
              className="w-full border border-stone-200 focus:border-stone-800 pl-10 pr-4 py-3 text-[13px] text-stone-900 outline-none transition-colors bg-white tracking-wide"
            />
          </div>
        </div>

        {/* Shown when Turnstile fails completely — prompts user to retry */}
        {turnstileStatus === "error" && (
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 px-3 py-2.5">
            <AlertCircle
              className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0"
              strokeWidth={1.5}
            />
            <p className="text-[11px] text-amber-700 tracking-wide leading-relaxed">
              Security check failed.{" "}
              <button
                type="button"
                onClick={resetTurnstile}
                className="underline underline-offset-2 font-medium hover:text-amber-900"
              >
                Retry
              </button>{" "}
              or refresh the page.
            </p>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2">
            <AlertCircle
              className="w-3.5 h-3.5 text-red-400 mt-0.5 shrink-0"
              strokeWidth={1.5}
            />
            <p className="text-[12px] text-red-500 tracking-wide">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitDisabled}
          className="w-full bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.16em] uppercase py-3.5 transition-colors duration-200 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {getButtonContent()}
        </button>
      </form>

      <p className="text-[11px] text-stone-300 text-center mt-4 tracking-wide">
        New users will be registered automatically
      </p>
    </>
  );
}
