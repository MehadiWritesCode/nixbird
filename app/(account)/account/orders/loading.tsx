export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      {/* Top progress bar */}
      <div className="fixed top-0 left-0 right-0 h-[2px] bg-stone-100 z-50">
        <div className="h-full bg-stone-800 animate-[loading_1s_ease-in-out_infinite]" />
      </div>
    </div>
  );
}
