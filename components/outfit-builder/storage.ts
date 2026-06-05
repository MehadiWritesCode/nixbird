import type { SavedOutfit, CanvasItem } from "./types";

const STORAGE_KEY = "nixbird_outfits";

export function loadOutfits(): SavedOutfit[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedOutfit[]) : [];
  } catch {
    return [];
  }
}

export function saveOutfit(name: string, items: CanvasItem[]): SavedOutfit {
  const outfit: SavedOutfit = {
    id: crypto.randomUUID(),
    name,
    items,
    createdAt: new Date().toISOString(),
  };
  const existing = loadOutfits();
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([outfit, ...existing].slice(0, 20)),
  );
  return outfit;
}

export function deleteOutfit(id: string): void {
  const updated = loadOutfits().filter((o) => o.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}
