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

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Turnstile } from "@marsidev/react-turnstile";
import Image from "next/image";
import { ROUTES } from "@/constants/routes";
import { useTurnstile } from "./hooks/useTurnstile";
import { useAuthForm } from "./hooks/useAuthForm";
import AuthFormIdle from "./AuthFormIdle";
import AuthFormSent from "./AuthFormSent";

export default function AuthForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/account/profile";

  const {
    turnstileKey,
    turnstileStatus,
    turnstileRef,
    handleTurnstileSuccess,
    handleTurnstileError,
    handleTurnstileExpire,
    resetTurnstile,
    ensureToken,
  } = useTurnstile();

  const {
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
  } = useAuthForm({
    callbackUrl,
    turnstileStatus,
    ensureToken,
    resetTurnstile,
  });

  return (
    <div className="w-full">
      {/* Invisible Turnstile widget — remounted via key when reset is needed */}
      <Turnstile
        key={turnstileKey}
        ref={turnstileRef}
        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
        options={{ theme: "light", size: "invisible", execution: "render" }}
        onSuccess={handleTurnstileSuccess}
        onError={handleTurnstileError}
        onExpire={handleTurnstileExpire}
        onWidgetLoad={() => {}}
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          overflow: "hidden",
          opacity: 0,
        }}
      />

      {/* Logo and page subtitle — subtitle changes based on current step */}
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
        <AuthFormIdle
          email={email}
          setEmail={setEmail}
          loading={loading}
          googleLoading={googleLoading}
          error={error}
          setError={setError}
          turnstileStatus={turnstileStatus}
          resetTurnstile={resetTurnstile}
          onSubmit={handleSubmit}
          onGoogleLogin={handleGoogleLogin}
        />
      ) : (
        <AuthFormSent
          email={email}
          loading={loading}
          error={error}
          resendCooldown={resendCooldown}
          turnstileStatus={turnstileStatus}
          onResend={handleResend}
          onBack={handleBack}
        />
      )}
    </div>
  );
}
