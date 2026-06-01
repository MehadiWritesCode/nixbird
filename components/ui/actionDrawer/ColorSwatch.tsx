"use client";

import React from "react";

export function ColorSwatch({
  color,
  color_hex,
  size = 30,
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
      <span className="text-[8px] text-black/50 font-medium leading-none">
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
