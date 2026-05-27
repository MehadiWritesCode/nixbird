"use client";

import { useEffect } from "react";

export default function ScrollAnchor() {
  useEffect(() => {
    const y = sessionStorage.getItem("product_scroll_y");
    if (y) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: parseInt(y), behavior: "instant" });
        sessionStorage.removeItem("product_scroll_y");
      });
    }

    return () => {
      sessionStorage.setItem("product_scroll_y", String(window.scrollY));
    };
  }, []);

  return null;
}
