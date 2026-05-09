export const dynamic = 'force-static'

import type { Metadata } from "next";
import AuthForm from "@/components/auth/AuthForm";

import { BackLink } from "@/components/ui/BackLink";

export const metadata: Metadata = {
  title: "Sign In — Nixbird",
  description: "Sign in or create your Nixbird account.",
};

export default function AuthPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
      <div
        className="fixed top-6 left-6 text-[11px] tracking-[0.14em] uppercase text-stone-500 hover:text-stone-900 active:text-stone-900 transition-colors duration-200 group"
      >
        <BackLink/>
      </div>
      <div className="w-full max-w-sm py-12">
        <AuthForm />
      </div>
    </main>
  );
}
