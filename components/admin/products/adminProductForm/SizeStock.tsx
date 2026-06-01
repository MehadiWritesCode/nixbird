// SizeStock.tsx
"use client";

import { Loader2 } from "lucide-react";
import { SIZES } from "../../hooks/useProductForm";
import Image from "next/image";

interface Variant {
  size: string;
  color: string;
  color_hex: string;
  stock: number;
  image_url: string;
  index?: number;
}

interface SizeStockProps {
  variants: Variant[];
  totalStock: number;
  uploadingIndex: number | null;
  toggleSize: (size: string) => void;
  addVariant: (size: string) => void;
  removeVariant: (index: number) => void;
  updateVariant: (index: number, data: Partial<Variant>) => void;
  handleVariantImageUpload: (index: number, file: File) => void;
}

const inputCls =
  "border border-stone-200 px-3 py-2 text-[12px] text-stone-700 outline-none focus:border-stone-400 bg-white tracking-wide";

export default function SizeStock({
  variants,
  totalStock,
  uploadingIndex,
  toggleSize,
  addVariant,
  removeVariant,
  updateVariant,
  handleVariantImageUpload,
}: SizeStockProps) {
  return (
    <div className="bg-white border border-stone-200 p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium">
          Sizes & Stock
        </h2>
        {totalStock > 0 && (
          <span className="text-[11px] text-emerald-600 tracking-wide">
            Total: {totalStock} units
          </span>
        )}
      </div>

      {/* Size toggles */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {SIZES.map((size) => {
          const hasSize = variants.some((v) => v.size === size);
          return (
            <button
              key={size}
              type="button"
              onClick={() => toggleSize(size)}
              className={`px-4 py-2 text-[11px] tracking-widest border transition-colors ${
                hasSize
                  ? "bg-stone-800 text-white border-stone-800"
                  : "bg-white text-stone-500 border-stone-200 hover:border-stone-400"
              }`}
            >
              {size}
            </button>
          );
        })}
      </div>

      {/* Per-size rows */}
      <div className="flex flex-col gap-4">
        {SIZES.filter((size) => variants.some((v) => v.size === size)).map(
          (size) => {
            const sizeVariants = variants
              .map((v, i) => ({ ...v, index: i }))
              .filter((v) => v.size === size);
            return (
              <div key={size} className="border border-stone-100 p-4">
                <p className="text-[11px] tracking-[0.14em] uppercase text-stone-500 mb-3">
                  Size {size}
                </p>

                {/* Column headers */}
                <div className="grid grid-cols-[1fr_80px_44px_24px] gap-2 mb-2 px-0.5">
                  {["Color", "Stock", "Img", ""].map((h) => (
                    <p
                      key={h}
                      className="text-[10px] text-stone-400 tracking-wide"
                    >
                      {h}
                    </p>
                  ))}
                </div>

                {/* Variant rows */}
                <div className="flex flex-col gap-2 mb-3">
                  {sizeVariants.map((v) => (
                    <div
                      key={v.index}
                      className="grid grid-cols-[1fr_80px_44px_24px] gap-2 items-center"
                    >
                      {/* Color name + hex picker */}
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={v.color}
                          onChange={(e) =>
                            updateVariant(v.index!, { color: e.target.value })
                          }
                          placeholder="e.g. Midnight Teal"
                          className={inputCls + " flex-1 min-w-0"}
                        />
                        <div
                          className="relative shrink-0"
                          title={v.color_hex || "Pick color"}
                        >
                          <input
                            type="color"
                            value={v.color_hex || "#000000"}
                            onChange={(e) =>
                              updateVariant(v.index!, {
                                color_hex: e.target.value,
                              })
                            }
                            className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                          />
                          <div
                            className="w-8 h-8 border border-stone-200 shrink-0"
                            style={{
                              backgroundColor: v.color_hex || "#e5e7eb",
                            }}
                          />
                        </div>
                      </div>

                      {/* Stock */}
                      <input
                        type="number"
                        value={v.stock}
                        onChange={(e) => {
                          const raw = Math.floor(Number(e.target.value));
                          updateVariant(v.index!, {
                            stock: isNaN(raw) || raw < 0 ? 0 : raw,
                          });
                        }}
                        placeholder="0"
                        min="0"
                        step="1"
                        className={inputCls + " text-center"}
                      />

                      {/* Image */}
                      {v.image_url ? (
                        <div className="relative w-10 h-10 group">
                          <Image
                            src={v.image_url}
                            alt={v.color}
                            width={40}
                            height={40}
                            className="object-cover border border-stone-200"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateVariant(v.index!, { image_url: "" })
                            }
                            className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-400 hover:bg-red-500 text-white rounded-full text-[10px] flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100"
                          >
                            ×
                          </button>
                        </div>
                      ) : (
                        <label className="w-10 h-10 border border-dashed border-stone-200 hover:border-stone-400 flex items-center justify-center cursor-pointer transition-colors bg-white shrink-0">
                          {uploadingIndex === v.index ? (
                            <Loader2
                              className="w-3.5 h-3.5 text-stone-400 animate-spin"
                              strokeWidth={1.5}
                            />
                          ) : (
                            <span className="text-[18px] text-stone-300 leading-none">
                              +
                            </span>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleVariantImageUpload(v.index!, file);
                                e.target.value = "";
                              }
                            }}
                          />
                        </label>
                      )}

                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() => removeVariant(v.index!)}
                        className="text-stone-300 hover:text-red-400 transition-colors text-xl leading-none justify-self-center"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addVariant(size)}
                  className="text-[11px] text-stone-400 hover:text-stone-600 tracking-wide transition-colors"
                >
                  + Add Color
                </button>
              </div>
            );
          },
        )}
      </div>

      {variants.length === 0 && (
        <p className="text-[11px] text-stone-400 mt-2">
          Select a size to add colors and stock.
        </p>
      )}
    </div>
  );
}
