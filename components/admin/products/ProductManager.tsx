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

import { Fragment, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, Search, Copy, Check, ChevronDown } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { AdminProduct } from "@/lib/queries/admin";
import {
  deleteProduct,
  toggleProductActive,
  updateVariantStock,
  deleteVariant,
} from "@/lib/queries/admin";
import type { EditingVariant, Variant } from "../types/adminProduct";
import { ActionButtons, ProductCard } from "./AdminProductCard";
import VariantPanel from "./VariantsPanel";

type Props = { products: AdminProduct[] };

function EmptyState({ search }: { search: string }) {
  return (
    <div className="text-center py-16">
      <p
        className="text-2xl font-light text-stone-300 mb-2"
        style={{ fontFamily: "var(--font-cormorant)" }}
      >
        No products found
      </p>
      <p className="text-[12px] text-stone-400">
        {search ? "Try a different search" : "Add your first product"}
      </p>
    </div>
  );
}

export default function AdminProductsClient({
  products: initialProducts,
}: Props) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [editingVariant, setEditingVariant] = useState<EditingVariant>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const copyToClipboard = async (id: string) => {
    await navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeletingId(id);
    const { error } = await deleteProduct(id);
    if (error) {
      alert("Failed to delete product");
    } else {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      if (expandedId === id) setExpandedId(null);
    }
    setDeletingId(null);
  };

  const handleToggleActive = async (id: string, current: boolean) => {
    setTogglingId(id);
    const { error } = await toggleProductActive(id, !current);
    if (error) {
      alert("Failed to update product");
    } else {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, is_active: !current } : p)),
      );
    }
    setTogglingId(null);
  };

  const handleDeleteVariant = async (
    productId: string,
    variantId: string,
    label: string,
  ) => {
    if (!confirm(`Delete variant "${label}"?`)) return;
    const { error } = await deleteVariant(variantId);
    if (error) {
      alert("Failed to delete variant");
    } else {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                product_variants: (p.product_variants ?? []).filter(
                  (v) => v.id !== variantId,
                ),
              }
            : p,
        ),
      );
    }
  };

  const handleUpdateVariantStock = async (
    productId: string,
    variantId: string,
    qty: number,
  ) => {
    const { error } = await updateVariantStock(variantId, qty);
    if (error) {
      alert("Failed to update stock");
    } else {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                product_variants: (p.product_variants ?? []).map((v) =>
                  v.id === variantId ? { ...v, stock: qty } : v,
                ),
              }
            : p,
        ),
      );
      setEditingVariant(null);
    }
  };

  const handlers = {
    editingVariant,
    setEditingVariant,
    handleDeleteVariant,
    handleUpdateVariantStock,
    handleToggleActive,
    handleDelete,
    copiedId,
    copyToClipboard,
    togglingId,
    deletingId,
    expandedId,
    setExpandedId,
  };

  // ── Derived ───────────────────────────────────────────────────────────────
  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.categories?.name.toLowerCase().includes(search.toLowerCase()),
  );
  const getTotalStock = (variants: Variant[]) =>
    variants.reduce((sum, v) => sum + v.stock, 0);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-stone-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 sm:mb-8">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1">
            Manage
          </p>
          <h1
            className="text-[24px] sm:text-[28px] font-light text-stone-800 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Products
          </h1>
        </div>
        <Link
          href={ROUTES.adminNewProduct}
          className="flex items-center gap-2 bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.12em] uppercase px-3 sm:px-4 py-2.5 transition-colors duration-200"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span className="hidden sm:inline">Add Product</span>
          <span className="sm:hidden">Add</span>
        </Link>
      </div>

      {/* Search + Stats */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="relative flex-1 sm:flex-none">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400"
            strokeWidth={1.5}
          />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 text-[12px] border border-stone-200 bg-white outline-none focus:border-stone-400 transition-colors w-full sm:w-64 tracking-wide"
          />
        </div>
        <p className="text-[12px] text-stone-400 tracking-wide shrink-0">
          {filtered.length} of {products.length}
        </p>
      </div>

      {/* ── Desktop Table ── */}
      <div className="hidden md:block bg-white border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100">
                {[
                  "Product",
                  "Category",
                  "Price",
                  "Stock",
                  "Status",
                  "Actions",
                  "",
                ].map((h, i) => (
                  <th
                    key={i}
                    className="text-left px-4 py-3 text-[10px] tracking-[0.14em] uppercase text-stone-400 font-normal"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState search={search} />
                  </td>
                </tr>
              ) : (
                filtered.map((product) => {
                  const variants = (product.product_variants ??
                    []) as Variant[];
                  const totalStock = getTotalStock(variants);
                  const isExpanded = expandedId === product.id;

                  return (
                    <Fragment key={product.id}>
                      <tr className="border-b border-stone-50 hover:bg-stone-50 transition-colors">
                        {/* Product */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="relative w-10 h-12 bg-stone-100 shrink-0 overflow-hidden">
                              {product.images?.[0] ? (
                                <Image
                                  src={product.images[0]}
                                  alt={product.name}
                                  fill
                                  className="object-cover"
                                  sizes="40px"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <span className="text-[8px] text-stone-300">
                                    IMG
                                  </span>
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="text-[13px] text-stone-800 tracking-wide font-medium line-clamp-1">
                                {product.name}
                              </p>
                              <div className="flex items-center gap-1 group">
                                <p
                                  className="text-[10px] text-stone-400 font-mono"
                                  title={product.id}
                                >
                                  {product.id.slice(0, 6)}...
                                  {product.id.slice(-4)}
                                </p>
                                <button
                                  onClick={() => copyToClipboard(product.id)}
                                  className={`w-6 h-6 flex items-center justify-center rounded-sm transition-colors ${copiedId === product.id ? "text-black" : "text-stone-400 hover:text-stone-700 hover:bg-stone-100"}`}
                                  title={
                                    copiedId === product.id
                                      ? "Copied!"
                                      : "Copy ID"
                                  }
                                >
                                  {copiedId === product.id ? (
                                    <Check
                                      className="w-3 h-3"
                                      strokeWidth={1.5}
                                    />
                                  ) : (
                                    <Copy
                                      className="w-3 h-3"
                                      strokeWidth={1.5}
                                    />
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-[12px] text-stone-500 capitalize">
                            {product.categories?.name ?? "—"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[13px] font-medium text-stone-700">
                              ৳{product.price.toLocaleString()}
                            </span>
                            {product.discount_price && (
                              <span className="text-[11px] text-stone-400 line-through">
                                ৳{product.discount_price.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-col gap-0.5">
                            <span
                              className={`text-[12px] font-medium ${totalStock > 0 ? "text-emerald-600" : "text-red-500"}`}
                            >
                              {totalStock}
                            </span>
                            <span className="text-[10px] text-stone-400">
                              {variants.length} variant
                              {variants.length !== 1 ? "s" : ""}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-[10px] tracking-[0.08em] uppercase px-2 py-1 rounded-sm ${product.is_active ? "bg-emerald-50 text-emerald-600" : "bg-stone-100 text-stone-400"}`}
                          >
                            {product.is_active ? "Active" : "Hidden"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <ActionButtons
                            product={product}
                            handlers={handlers}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() =>
                              setExpandedId(isExpanded ? null : product.id)
                            }
                            className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors"
                          >
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                              strokeWidth={1.5}
                            />
                          </button>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-stone-50 border-b border-stone-100">
                          <td colSpan={7} className="px-4 py-4">
                            <div className="pl-14">
                              <VariantPanel
                                product={product}
                                editingVariant={editingVariant}
                                setEditingVariant={setEditingVariant}
                                handleDeleteVariant={handleDeleteVariant}
                                handleUpdateVariantStock={
                                  handleUpdateVariantStock
                                }
                              />
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Mobile Cards ── */}
      <div className="md:hidden flex flex-col gap-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-stone-200 py-16">
            <EmptyState search={search} />
          </div>
        ) : (
          filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              handlers={handlers}
            />
          ))
        )}
      </div>
    </div>
  );
}
