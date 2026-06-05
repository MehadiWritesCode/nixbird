"use client";

import { useEffect } from "react";

export default function ScrollAnchor() {
  useEffect(() => {
    const y = sessionStorage.getItem("product_scroll_y");
    sessionStorage.removeItem("product_scroll_y");
    if (y) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: parseInt(y), behavior: "instant" });
      });
    }
  }, []);

  return null;
}
