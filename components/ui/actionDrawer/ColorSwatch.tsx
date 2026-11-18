"use client";

/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import React from "react";

export function ColorSwatch({
  color,
  color_hex,
  size = 26,
  isSelected = false,
  outOfStock = false,
  onClick,
  disabled,
  dimmed = false,
}: {
  color: string;
  color_hex: string | null;
  size?: number;
  isSelected?: boolean;
  outOfStock?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  dimmed?: boolean;
}) {
  const hex = color_hex || null;
  const initials = color.trim().slice(0, 2).toUpperCase();

  const baseStyle: React.CSSProperties = {
    width: size,
    height: size,
    opacity: dimmed ? 0.35 : outOfStock ? 0.3 : 1,
    outline: isSelected ? "2px solid #000" : "2px solid transparent",
    outlineOffset: "2px",
    flexShrink: 0,
  };

  const inner = hex ? (
    <span
      className="w-full h-full rounded-full block"
      style={{ backgroundColor: hex }}
    />
  ) : (
    <span className="w-full h-full rounded-full border border-black/20 bg-stone-100 flex items-center justify-center">
      <span className="text-[7px] text-black/50 font-medium leading-none">
        {initials}
      </span>
    </span>
  );

  if (!onClick) {
    return (
      <span
        title={color}
        className="rounded-full inline-flex"
        style={baseStyle}
      >
        {inner}
      </span>
    );
  }

  return (
    <button
      disabled={disabled}
      onClick={onClick}
      title={color}
      aria-label={color}
      className="relative rounded-full transition-all duration-150 inline-flex"
      style={baseStyle}
    >
      {inner}
      {outOfStock && (
        <span className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-full">
          <span className="w-full h-px bg-black/40 rotate-45 block" />
        </span>
      )}
    </button>
  );
}
