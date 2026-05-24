"use client";

type Props = {
  message?: string;
};

export default function ProductSectionError({
  message = "Something went wrong. Please refresh the page.",
}: Props) {
  return (
    <section className="py-12 px-4 md:px-8">
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-gray-300 py-16 text-center">
        <span className="text-3xl">⚠️</span>
        <p className="text-sm text-gray-500">{message}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 rounded-md bg-gray-900 px-4 py-2 text-xs font-medium text-white hover:bg-gray-700 transition-colors"
        >
          Try again
        </button>
      </div>
    </section>
  );
}
