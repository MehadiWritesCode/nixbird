"use client";

import FloatingContact from "@/components/ui/shared/FloatingContact";
import type { ProductContext } from "@/components/ui/shared/FloatingContact";

export default function ProductFloatingContact(props: ProductContext) {
  return <FloatingContact product={props} />;
}
