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

import { useState, useRef, useEffect } from "react";

export const PRESET_COLORS: { name: string; hex: string | null }[] = [
  // basics
  { name: "Red", hex: "#cc0000" },
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f5f5f5" },
  { name: "Blue", hex: "#3182ce" },
  { name: "Green", hex: "#38a169" },
  { name: "Yellow", hex: "#d69e2e" },
  { name: "Orange", hex: "#dd6b20" },
  { name: "Pink", hex: "#d53f8c" },
  { name: "Purple", hex: "#805ad5" },
  { name: "Brown", hex: "#744210" },
  { name: "Grey", hex: "#718096" },
  // navy / blue family
  { name: "Navy", hex: "#1a365d" },
  { name: "Navy Blue", hex: "#1a365d" },
  { name: "Royal Blue", hex: "#4169e1" },
  { name: "Sky Blue", hex: "#87ceeb" },
  { name: "Baby Blue", hex: "#89cff0" },
  { name: "Light Blue", hex: "#add8e6" },
  { name: "Dark Blue", hex: "#00008b" },
  { name: "Midnight Blue", hex: "#191970" },
  { name: "Cobalt", hex: "#0047ab" },
  { name: "Denim", hex: "#1560bd" },
  { name: "Indigo", hex: "#4b0082" },
  { name: "Steel Blue", hex: "#4682b4" },
  { name: "Powder Blue", hex: "#b0e0e6" },
  // green family
  { name: "Dark Green", hex: "#276749" },
  { name: "Olive", hex: "#6b7c3a" },
  { name: "Olive Green", hex: "#6b7c3a" },
  { name: "Teal", hex: "#2c7a7b" },
  { name: "Mint", hex: "#98ff98" },
  { name: "Mint Green", hex: "#98ff98" },
  { name: "Sage", hex: "#b2ac88" },
  { name: "Sage Green", hex: "#8fae8b" },
  { name: "Forest Green", hex: "#228b22" },
  { name: "Army Green", hex: "#4b5320" },
  { name: "Hunter Green", hex: "#355e3b" },
  { name: "Lime", hex: "#32cd32" },
  { name: "Lime Green", hex: "#32cd32" },
  { name: "Emerald", hex: "#50c878" },
  { name: "Jade", hex: "#00a86b" },
  { name: "Bottle Green", hex: "#006a4e" },
  { name: "Pista", hex: "#93c572" },
  { name: "Pistachio", hex: "#93c572" },
  // red / pink family
  { name: "Maroon", hex: "#742a2a" },
  { name: "Burgundy", hex: "#800020" },
  { name: "Wine", hex: "#722f37" },
  { name: "Crimson", hex: "#dc143c" },
  { name: "Scarlet", hex: "#ff2400" },
  { name: "Rust", hex: "#b7410e" },
  { name: "Brick Red", hex: "#cb4154" },
  { name: "Cherry", hex: "#de3163" },
  { name: "Rose", hex: "#ff007f" },
  { name: "Hot Pink", hex: "#ff69b4" },
  { name: "Light Pink", hex: "#ffb6c1" },
  { name: "Baby Pink", hex: "#f4c2c2" },
  { name: "Blush", hex: "#de5d83" },
  { name: "Blush Pink", hex: "#de5d83" },
  { name: "Dusty Rose", hex: "#c4836a" },
  { name: "Mauve", hex: "#e0b0ff" },
  { name: "Magenta", hex: "#ff00ff" },
  { name: "Fuchsia", hex: "#ff00ff" },
  { name: "Coral", hex: "#ff6b6b" },
  { name: "Salmon", hex: "#fa8072" },
  { name: "Peach", hex: "#ffcba4" },
  { name: "Watermelon", hex: "#fc6c85" },
  // white / grey / black family
  { name: "Off White", hex: "#f8f4ef" },
  { name: "Ivory", hex: "#fffff0" },
  { name: "Cream", hex: "#fdf6e3" },
  { name: "Snow", hex: "#fffafa" },
  { name: "Light Grey", hex: "#d3d3d3" },
  { name: "Silver", hex: "#c0c0c0" },
  { name: "Dark Grey", hex: "#404040" },
  { name: "Charcoal", hex: "#36454f" },
  { name: "Ash", hex: "#b2beb5" },
  { name: "Ash Grey", hex: "#b2beb5" },
  { name: "Smoke", hex: "#738276" },
  { name: "Graphite", hex: "#474a51" },
  { name: "Slate", hex: "#708090" },
  { name: "Melange", hex: "#9e9e9e" },
  // brown / earth family
  { name: "Camel", hex: "#c19a6b" },
  { name: "Tan", hex: "#d2b48c" },
  { name: "Sand", hex: "#c2b280" },
  { name: "Beige", hex: "#d4b483" },
  { name: "Khaki", hex: "#c3b091" },
  { name: "Coffee", hex: "#6f4e37" },
  { name: "Chocolate", hex: "#7b3f00" },
  { name: "Mocha", hex: "#967259" },
  { name: "Latte", hex: "#c8a882" },
  { name: "Taupe", hex: "#483c32" },
  { name: "Walnut", hex: "#5c3317" },
  { name: "Chestnut", hex: "#954535" },
  { name: "Sienna", hex: "#a0522d" },
  { name: "Terracotta", hex: "#e2725b" },
  { name: "Copper", hex: "#b87333" },
  // yellow / gold family
  { name: "Mustard", hex: "#e1ad01" },
  { name: "Mustard Yellow", hex: "#e1ad01" },
  { name: "Gold", hex: "#ffd700" },
  { name: "Golden", hex: "#ffd700" },
  { name: "Lemon", hex: "#fff44f" },
  { name: "Lemon Yellow", hex: "#fff44f" },
  { name: "Butter", hex: "#fffaa0" },
  { name: "Amber", hex: "#ffbf00" },
  // purple family
  { name: "Lavender", hex: "#e6e6fa" },
  { name: "Lilac", hex: "#c8a2c8" },
  { name: "Violet", hex: "#7f00ff" },
  { name: "Plum", hex: "#8e4585" },
  { name: "Grape", hex: "#6f2da8" },
  { name: "Orchid", hex: "#da70d6" },
  { name: "Wisteria", hex: "#c9a0dc" },
  // cyan / teal family
  { name: "Cyan", hex: "#0987a0" },
  { name: "Turquoise", hex: "#40e0d0" },
  { name: "Aqua", hex: "#00ffff" },
  { name: "Aquamarine", hex: "#7fffd4" },
  { name: "Teal Blue", hex: "#367588" },
  { name: "Peacock", hex: "#33a1c9" },
  { name: "Duck Blue", hex: "#0d6e7b" },
  { name: "Ice Blue", hex: "#d0e8f2" },
  // multicolor / special
  { name: "Multicolor", hex: null },
  { name: "Multi", hex: null },
  { name: "Printed", hex: null },
  { name: "Tie Dye", hex: null },
];

type Props = {
  color: string;
  color_hex: string | null;
  onChange: (color: string, color_hex: string | null) => void;
};

export default function ColorInput({ color, color_hex, onChange }: Props) {
  const [query, setQuery] = useState(color);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Sync external color name changes
  useEffect(() => {
    setQuery(color);
  }, [color]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered =
    query.trim().length === 0
      ? []
      : PRESET_COLORS.filter((c) =>
          c.name.toLowerCase().includes(query.toLowerCase().trim()),
        ).slice(0, 8);

  const handleSelect = (preset: { name: string; hex: string | null }) => {
    setQuery(preset.name);
    onChange(preset.name, preset.hex);
    setOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setOpen(true);
    // If user clears or types something not in preset, keep color_hex as-is
    // until they pick from dropdown or use color picker
    onChange(val, color_hex);
  };

  const handleColorPickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(query, e.target.value);
  };

  const inputCls =
    "border border-stone-200 px-3 py-2 text-[12px] text-stone-700 outline-none focus:border-stone-400 bg-white tracking-wide w-full";

  return (
    <div
      ref={wrapperRef}
      className="relative flex items-center gap-1.5 flex-1 min-w-0"
    >
      {/* Text input with dropdown */}
      <div className="relative flex-1 min-w-0">
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => {
            setFocused(true);
            if (query.trim().length > 0) setOpen(true);
          }}
          placeholder="e.g. Red, Ice Blue"
          className={inputCls}
          autoComplete="off"
        />

        {/* Dropdown */}
        {open && filtered.length > 0 && (
          <div className="absolute top-full left-0 right-0 z-50 bg-white border border-stone-200 border-t-0 shadow-sm max-h-[200px] overflow-y-auto">
            {filtered.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(preset);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-stone-50 transition-colors text-left"
              >
                {/* Swatch */}
                {preset.hex ? (
                  <span
                    className="w-4 h-4 rounded-full border border-black/10 shrink-0"
                    style={{ backgroundColor: preset.hex }}
                  />
                ) : (
                  <span className="w-4 h-4 rounded-full border border-black/20 bg-stone-100 shrink-0" />
                )}
                <span className="text-[12px] text-stone-700 tracking-wide">
                  {preset.name}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Color picker — always visible, allows custom hex */}
      <div className="relative shrink-0" title={color_hex || "Pick color"}>
        <input
          type="color"
          value={color_hex || "#000000"}
          onChange={handleColorPickerChange}
          className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
        />
        <div
          className="w-8 h-8 border border-stone-200 shrink-0 transition-colors"
          style={{ backgroundColor: color_hex || "#e5e7eb" }}
        />
      </div>
    </div>
  );
}
