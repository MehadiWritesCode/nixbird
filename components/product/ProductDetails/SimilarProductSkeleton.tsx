export default function SimilarProductsSkeleton() {
  return (
    <section className="mt-12 px-4 lg:px-16 xl:px-24 bg-white">
      {/* Title placeholder */}
      <div className="h-7 w-48 bg-gray-200 rounded animate-pulse mb-6" />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-2">
            <div className="aspect-[3/4] w-full bg-gray-200 rounded-lg animate-pulse" />
            {/* Product name */}
            <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />
            {/* Price */}
            <div className="h-4 w-1/2 bg-gray-200 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </section>
  );
}
