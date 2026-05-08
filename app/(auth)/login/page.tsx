export const dynamic = 'force-static'

import type { Metadata } from "next";
import AuthForm from "@/components/auth/AuthForm";
import Link from "next/link";
import { ROUTES } from "../../../constants";

export const metadata: Metadata = {
  title: "Sign In — Nixbird",
  description: "Sign in or create your Nixbird account.",
};

export default function AuthPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
      <Link
        href={ROUTES.home}
        className="fixed top-6 left-6 text-[11px] tracking-[0.14em] uppercase text-stone-500 hover:text-stone-900 active:text-stone-900 transition-colors duration-200 group"
      >
        <span className="relative">
          Home
          <span className="absolute -bottom-px left-0 w-0 h-px bg-stone-900 group-hover:w-full group-active:w-full transition-all duration-200" />
        </span>
      </Link>
      <div className="w-full max-w-sm py-12">
        <AuthForm />
      </div>
    </main>
  );
}
