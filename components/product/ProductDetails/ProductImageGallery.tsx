import Image from "next/image";
import { ZoomIn } from "lucide-react";

type Props = {
  images: string[];
  productName: string;
  selectedImage: number;
  isAutoPlaying: boolean;
  sliderWidth: number;
  sliderRef: React.RefObject<HTMLDivElement | null>;
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchMove: (e: React.TouchEvent) => void;
  onTouchEnd: () => void;
  onZoomOpen: () => void;
  onPrev: () => void;
  onNext: () => void;
  onDotClick: (i: number) => void;
  pauseAutoPlay: () => void;
  resumeAutoPlay: () => void;
};

export default function ProductImageGallery({
  images,
  productName,
  selectedImage,
  isAutoPlaying,
  sliderWidth,
  sliderRef,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onZoomOpen,
  onPrev,
  onNext,
  onDotClick,
  pauseAutoPlay,
  resumeAutoPlay,
}: Props) {
  if (images.length === 0) {
    return (
      <>
        {/* Mobile empty */}
        <div
          className="lg:hidden w-full bg-stone-100 flex items-center justify-center rounded-sm"
          style={{ height: "380px" }}
        >
          <span
            className="text-[13px] tracking-[0.2em] uppercase text-stone-300"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Nixbird
          </span>
        </div>
        {/* Desktop empty */}
        <div
          className="hidden lg:flex w-full bg-stone-100 items-center justify-center"
          style={{ height: "580px" }}
        >
          <span
            className="text-[13px] tracking-[0.2em] uppercase text-stone-300"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Nixbird
          </span>
        </div>
      </>
    );
  }

  return (
    <>
      {/* ── MOBILE slider ── */}
      <div className="lg:hidden">
        <div
          ref={sliderRef}
          className="relative overflow-hidden select-none rounded-sm"
          style={{ height: "380px" }}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onClick={onZoomOpen}
        >
          <div
            className="flex h-full"
            style={{
              transform: sliderWidth
                ? `translateX(${selectedImage * -(sliderWidth + 8)}px)`
                : "translateX(0)",
              transition:
                "transform 0.38s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            }}
          >
            {images.map((img, i) => (
              <div
                key={i}
                className="relative h-full flex-shrink-0 bg-stone-100"
                style={{
                  width: sliderWidth ? `${sliderWidth}px` : "100%",
                  marginRight: "8px",
                }}
              >
                <Image
                  src={img}
                  alt={`${productName} ${i + 1}`}
                  fill
                  className="object-cover object-top"
                  priority={i === 0}
                  sizes="90vw"
                />
              </div>
            ))}
          </div>

          {images.length > 1 && (
            <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm text-white text-[10px] tracking-[0.12em] px-2 py-1 z-20">
              {selectedImage + 1} / {images.length}
            </div>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDotClick(i);
                  }}
                  className={`rounded-full transition-all duration-300 ${
                    i === selectedImage
                      ? "w-5 h-1.5 bg-white"
                      : "w-1.5 h-1.5 bg-white/50"
                  }`}
                />
              ))}
            </div>
          )}

          {images.length > 1 && isAutoPlaying && (
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-stone-200/30 z-20 overflow-hidden">
              <div
                key={selectedImage}
                className="h-full bg-stone-800/50"
                style={{ animation: "progress 4s linear forwards" }}
              />
            </div>
          )}
        </div>
      </div>

      {/* ── DESKTOP crossfade ── */}
      <div className="hidden lg:block">
        <div
          className="relative group"
          onMouseEnter={pauseAutoPlay}
          onMouseLeave={resumeAutoPlay}
        >
          <div
            className="relative w-full bg-stone-100 overflow-hidden cursor-zoom-in"
            style={{ height: "580px" }}
            onClick={onZoomOpen}
          >
            {images.map((img, i) => (
              <div
                key={i}
                className={`absolute inset-0 transition-opacity duration-500 ${
                  i === selectedImage ? "opacity-100 z-10" : "opacity-0 z-0"
                }`}
              >
                <Image
                  src={img}
                  alt={`${productName} ${i + 1}`}
                  fill
                  className="object-cover object-top"
                  priority={i === 0}
                  sizes="480px"
                />
              </div>
            ))}

            <div className="absolute bottom-3 right-3 bg-white/80 backdrop-blur-sm p-2 z-20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <ZoomIn className="w-4 h-4 text-stone-600" strokeWidth={1.5} />
            </div>

            {images.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPrev();
                  pauseAutoPlay();
                  setTimeout(resumeAutoPlay, 6000);
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-white/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-white"
                aria-label="Previous image"
              >
                <svg
                  className="w-3.5 h-3.5 text-stone-700"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>
            )}

            {images.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onNext();
                  pauseAutoPlay();
                  setTimeout(resumeAutoPlay, 6000);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-white/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-white"
                aria-label="Next image"
              >
                <svg
                  className="w-3.5 h-3.5 text-stone-700"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            )}

            {images.length > 1 && (
              <div className="absolute bottom-3 left-3 bg-black/40 backdrop-blur-sm text-white text-[10px] tracking-[0.12em] px-2 py-1 z-20">
                {selectedImage + 1} / {images.length}
              </div>
            )}

            {images.length > 1 && isAutoPlaying && (
              <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-stone-200/30 z-20 overflow-hidden">
                <div
                  key={selectedImage}
                  className="h-full bg-stone-800/50"
                  style={{ animation: "progress 4s linear forwards" }}
                />
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex justify-center gap-1.5 mt-3">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => {
                    onDotClick(i);
                    pauseAutoPlay();
                    setTimeout(resumeAutoPlay, 6000);
                  }}
                  className={`rounded-full transition-all duration-300 ${
                    i === selectedImage
                      ? "w-5 h-1.5 bg-stone-800"
                      : "w-1.5 h-1.5 bg-stone-300 hover:bg-stone-500"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
