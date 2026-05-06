import Link from 'next/link'
import { ROUTES } from '@/constants'

export default function NotFound() {
  return (
    <main className="min-h-screen bg-stone-50 flex flex-col items-center justify-center px-4">

      {/* Number */}
      <p className="text-[11px] tracking-[0.2em] uppercase text-stone-300 mb-6">
        Error 404
      </p>

      {/* Divider */}
      <div className="w-8 h-px bg-stone-300 mb-6" />

      {/* Message */}
      <h1 className="text-[15px] tracking-[0.08em] text-stone-700 mb-2 font-normal">
        Page not found
      </h1>
      <p className="text-[12px] tracking-wide text-stone-400 text-center max-w-xs">
        The page you`re looking for doesn`t exist or has been moved.
      </p>

      {/* Back home */}
      <Link
        href={ROUTES.home}
        className="mt-10 text-[11px] tracking-[0.14em] uppercase text-stone-500 hover:text-stone-900 active:text-stone-900 transition-colors duration-200 group"
      >
        <span className="relative">
          Back to home
          <span className="absolute -bottom-px left-0 w-0 h-px bg-stone-900 group-hover:w-full group-active:w-full transition-all duration-200" />
        </span>
      </Link>

    </main>
  )
}
