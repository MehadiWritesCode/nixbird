"use client";

import { useState, useRef, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Mail,
  ArrowRight,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ROUTES } from "@/constants/routes";
import { Turnstile, TurnstileInstance } from "@marsidev/react-turnstile";
import Image from "next/image";

type AuthStep = "idle" | "sent";
type TurnstileStatus = "loading" | "verifying" | "solved" | "error" | "expired";

export default function AuthForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/account/profile";

  const [step, setStep] = useState<AuthStep>("idle");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileStatus>("loading");

  const tokenRef = useRef<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance>(null);
  const pendingResolve = useRef<((token: string | null) => void) | null>(null);

  const supabase = createClient();

  // ─── Turnstile callbacks ────────────────────────────────────────

  const handleTurnstileSuccess = useCallback((token: string) => {
    tokenRef.current = token;
    setTurnstileStatus("solved");
    pendingResolve.current?.(token);
    pendingResolve.current = null;
  }, []);

  const handleTurnstileError = useCallback(() => {
    tokenRef.current = null;
    setTurnstileStatus("error");
    pendingResolve.current?.(null);
    pendingResolve.current = null;
  }, []);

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

  const resetTurnstile = useCallback(() => {
    tokenRef.current = null;
    pendingResolve.current = null;
    setTurnstileStatus("loading");
    setTurnstileKey((k) => k + 1);
  }, []);

  // ─── Ensure token before submit ─────────────────────────────────

  const ensureToken = useCallback((): Promise<string | null> => {
    if (tokenRef.current) return Promise.resolve(tokenRef.current);
    if (turnstileStatus === "error") return Promise.resolve(null);

    // যদি solved না হয়ে থাকে, reset করে নতুন করে চেষ্টা করো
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
      }, 12_000); // 12s timeout
    });
  }, [turnstileStatus]);

  // ─── Cooldown timer ─────────────────────────────────────────────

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

  // ─── Google OAuth ────────────────────────────────────────────────

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?callbackUrl=${encodeURIComponent(callbackUrl)}`,
      },
    });
    if (error) {
      setError(error.message);
      setGoogleLoading(false);
    }
  };

  // ─── Send magic link ─────────────────────────────────────────────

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

    const res = await fetch("/api/auth/magic-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim(),
        turnstileToken: token,
        callbackUrl,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Something went wrong. Please try again.");
      resetTurnstile();
      return false;
    }

    tokenRef.current = null;
    return true;
  }, [ensureToken, email, callbackUrl, turnstileStatus, resetTurnstile]);

  // ─── Form handlers ───────────────────────────────────────────────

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

  const handleResend = async () => {
    if (resendCooldown > 0 || loading) return;
    setLoading(true);
    setError("");
    const ok = await sendMagicLink();
    if (ok) startCooldown();
    setLoading(false);
  };

  const handleBack = () => {
    setStep("idle");
    setError("");
    resetTurnstile();
  };

  // ─── Submit button state ─────────────────────────────────────────

  const isSubmitDisabled =
    loading || turnstileStatus === "error" || !email.trim();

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

  // ────────────────────────────────────────────────────────────────

  return (
    <div className="w-full">
      {/*
        Dashboard: Invisible mode রাখো।

        মূল fix: আগে pointerEvents:"none" + position:"fixed" ছিল।
        Turnstile internally একটা iFrame render করে — সেই iFrame এ
        pointer events block হলে Cloudflare এর challenge complete হয় না,
        token কখনো আসে না।

        এখন: visually hidden কিন্তু iFrame এর events intact।
      */}
      <Turnstile
        key={turnstileKey}
        ref={turnstileRef}
        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
        options={{
          theme: "light",
          size: "invisible", // dashboard এর সাথে match
          execution: "render", // page load এ auto-execute
        }}
        onSuccess={handleTurnstileSuccess}
        onError={handleTurnstileError}
        onExpire={handleTurnstileExpire}
        onWidgetLoad={() => setTurnstileStatus("verifying")}
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          overflow: "hidden",
          opacity: 0,
          // pointerEvents নেই — iFrame কাজ করতে পারবে
        }}
      />

      {/* Logo */}
      <div className="text-center mb-10">
        <Link href={ROUTES.home} className="inline-flex justify-center">
          <Image
            src="/logo.png"
            alt="Nixbird"
            width={160}
            height={30}
            priority
            style={{ width: "160px", height: "auto" }}
          />
        </Link>
        <p className="text-[11px] tracking-[0.14em] uppercase text-stone-400 mt-2">
          {step === "sent" ? "Check your inbox" : "Sign in or create account"}
        </p>
      </div>

      {step === "idle" ? (
        <>
          {/* Google */}
          <button
            onClick={handleGoogleLogin}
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

          {/* Divider */}
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-stone-200" />
            <span className="text-[11px] tracking-[0.1em] uppercase text-stone-300">
              or
            </span>
            <div className="flex-1 h-px bg-stone-200" />
          </div>

          {/* Email form */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4"
            noValidate
          >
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

            {/* Turnstile hard error */}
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
                <p className="text-[12px] text-red-500 tracking-wide">
                  {error}
                </p>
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
      ) : (
        /* Sent step */
        <div className="flex flex-col items-center gap-5 text-center">
          <CheckCircle className="w-10 h-10 text-stone-400" strokeWidth={1} />
          <div className="flex flex-col gap-1.5">
            <p className="text-[13px] text-stone-700 tracking-wide">
              We sent a magic link to
            </p>
            <p className="text-[14px] font-medium text-stone-900 tracking-wide">
              {email}
            </p>
            <p className="text-[12px] text-stone-400 tracking-wide mt-1">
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
            <button
              onClick={handleResend}
              disabled={
                resendCooldown > 0 || loading || turnstileStatus === "error"
              }
              className="text-[11px] tracking-[0.12em] uppercase text-stone-400 hover:text-stone-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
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
              onClick={handleBack}
              className="text-[11px] tracking-[0.1em] uppercase text-stone-300 hover:text-stone-600 transition-colors"
            >
              ← Use different email
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
