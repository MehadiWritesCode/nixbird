# Outfit Builder

**URL:** `/outfit-builder`
**Files:** `components/outfit-builder/*` (`OutfitBuilderClient`, `ProductSidebar`, `StyleCanvas`, `queries.ts`, `storage.ts`, `types.ts`)

A drag and drop canvas where a customer can put products together to see an outfit.

## How to Use

1. Search a product in the side panel (uses `search_products_smart`, up to 24 results).
2. **Drag** a product onto the canvas. It starts at 120 × 150 px.
3. Move it (mouse or touch), resize it, bring it to front, or remove it.
4. **Save** the outfit with a name (default "Outfit N").
5. Open or delete saved outfits later.

## Storage

Saved only in the browser: `localStorage` key `nixbird_outfits`. Maximum **20** outfits. Nothing is saved in the database.

## Data Shapes

`CanvasItem`: `uid, product, x, y, w, h, zIndex`
`SavedOutfit`: `id, name, items, createdAt`
