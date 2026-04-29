import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-4xl font-medium tracking-tight">404</h1>
      <p className="text-gray-500 text-sm">Page not found</p>
      <Link
        href="/"
        className="text-sm underline underline-offset-4 hover:opacity-70 transition"
      >
        Back to home
      </Link>
    </div>
  )
}
