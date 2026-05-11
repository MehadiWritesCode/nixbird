"use client";

type Props = {
  notes: string;
  setNotes: (v: string) => void;
};

export function NotesSection({ notes, setNotes }: Props) {
  return (
    <section className="px-5 sm:px-0 py-6 sm:py-8 lg:py-0">
      <div className="flex items-center gap-2.5 mb-5">
        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-stone-900 text-white text-[9px] font-bold shrink-0">
          3
        </span>
        <span className="text-[11px] tracking-[0.18em] uppercase text-stone-700 font-semibold">
          Order Notes
        </span>
        <span className="text-[10px] text-stone-400 uppercase tracking-wide">
          — Optional
        </span>
      </div>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Any special instructions..."
        rows={3}
        className="w-full bg-transparent border-b border-stone-200 py-3 text-[15px] text-stone-700 outline-none focus:border-stone-800 resize-none transition-colors placeholder:text-stone-300 tracking-wide leading-relaxed"
      />
    </section>
  );
}
