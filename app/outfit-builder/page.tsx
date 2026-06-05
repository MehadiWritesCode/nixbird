// app/outfit-builder/page.tsx  ← Server Component (no "use client")

import { OutfitBuilderClient } from "@/components/outfit-builder/OutfitBuilderClient";

export default async function OutfitBuilderPage() {
  return <OutfitBuilderClient />;
}
