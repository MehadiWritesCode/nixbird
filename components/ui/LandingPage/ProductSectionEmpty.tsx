type Props = {
  message?: string;
};

export default function ProductSectionEmpty({
  message = "No products found.",
}: Props) {
  return (
    <section className="py-12 px-4 md:px-8">
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 py-16 text-center">
        <span className="text-3xl">🛍️</span>
        <p className="text-sm text-gray-400">{message}</p>
      </div>
    </section>
  );
}
