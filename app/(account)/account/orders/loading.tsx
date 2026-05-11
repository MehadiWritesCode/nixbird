export default function Loading() {
  return (
    <div className="min-h-screen bg-[#f5f5f3] flex items-center justify-center">
      <div className="flex gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:0ms]" />
        <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:150ms]" />
        <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:300ms]" />
      </div>
    </div>
  );
}
