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

import { Edit, Trash2 } from "lucide-react";
import { AdminProduct } from "@/lib/queries/admin";
import type { Variant, EditingVariant } from "../types/adminProduct";

interface Props {
  product: AdminProduct;
  editingVariant: EditingVariant;
  setEditingVariant: (v: EditingVariant) => void;
  handleDeleteVariant: (
    productId: string,
    variantId: string,
    label: string,
  ) => void;
  handleUpdateVariantStock: (
    productId: string,
    variantId: string,
    qty: number,
  ) => void;
}

export default function VariantPanel({
  product,
  editingVariant,
  setEditingVariant,
  handleDeleteVariant,
  handleUpdateVariantStock,
}: Props) {
  const variants = (product.product_variants ?? []) as Variant[];

  const grouped = variants.reduce<Record<string, Variant[]>>((acc, v) => {
    if (!acc[v.size]) acc[v.size] = [];
    acc[v.size].push(v);
    return acc;
  }, {});

  return (
    <div className="pt-3 mt-3 border-t border-stone-100">
      <p className="text-[10px] tracking-[0.16em] uppercase text-stone-400 mb-3">
        Variants & Stock
      </p>
      <div className="flex flex-col gap-4">
        {Object.entries(grouped).map(([size, sizeVariants]) => (
          <div key={size}>
            <p className="text-[10px] tracking-[0.12em] uppercase text-stone-500 font-medium mb-2">
              Size: {size}
            </p>
            <div className="flex flex-col gap-2 pl-2">
              {sizeVariants.map((variant) => {
                const isEditing = editingVariant?.variantId === variant.id;
                const label = `${size} / ${variant.color}`;
                return (
                  <div
                    key={variant.id}
                    className="flex items-center gap-3 flex-wrap"
                  >
                    {/* Color swatch */}
                    <div className="flex items-center gap-2 w-28 shrink-0">
                      <div
                        className="w-3.5 h-3.5 rounded-full border border-stone-200 shrink-0"
                        style={{ backgroundColor: variant.color.toLowerCase() }}
                      />
                      <span className="text-[12px] text-stone-600 capitalize truncate">
                        {variant.color}
                      </span>
                    </div>

                    {isEditing ? (
                      <div className="flex items-center gap-2 flex-wrap">
                        <input
                          type="number"
                          min={0}
                          value={editingVariant!.qty}
                          onChange={(e) =>
                            setEditingVariant({
                              ...editingVariant!,
                              qty: Number(e.target.value),
                            })
                          }
                          className="w-20 border border-stone-200 px-2 py-1 text-[12px] outline-none focus:border-stone-400"
                        />
                        <button
                          onClick={() =>
                            handleUpdateVariantStock(
                              product.id,
                              variant.id,
                              editingVariant!.qty,
                            )
                          }
                          className="text-[11px] tracking-[0.08em] uppercase bg-stone-800 text-white px-3 py-1 hover:bg-black transition-colors"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingVariant(null)}
                          className="text-[11px] tracking-[0.08em] uppercase text-stone-400 hover:text-stone-700 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-[12px] font-medium w-14 ${
                            variant.stock === 0
                              ? "text-red-500"
                              : variant.stock <= 5
                                ? "text-amber-600"
                                : "text-emerald-600"
                          }`}
                        >
                          {variant.stock} left
                        </span>
                        <button
                          onClick={() =>
                            setEditingVariant({
                              variantId: variant.id,
                              qty: variant.stock,
                            })
                          }
                          className="text-[11px] tracking-[0.08em] uppercase text-stone-400 hover:text-stone-700 transition-colors flex items-center gap-1"
                        >
                          <Edit className="w-3 h-3" strokeWidth={1.5} /> Edit
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteVariant(product.id, variant.id, label)
                          }
                          className="text-[11px] tracking-[0.08em] uppercase text-stone-400 hover:text-red-500 transition-colors flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" strokeWidth={1.5} />{" "}
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {variants.length === 0 && (
          <p className="text-[12px] text-stone-400">No variants added yet.</p>
        )}
      </div>
    </div>
  );
}
