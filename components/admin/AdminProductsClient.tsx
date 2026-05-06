"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Copy,Check  } from "lucide-react";

import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { AdminProduct } from "@/lib/queries/admin";
import {
  deleteProduct,
  toggleProductActive,
  updateSizeStock,
  deleteSize,
} from "@/lib/queries/admin";

type Props = { products: AdminProduct[] };

export default function AdminProductsClient({
  products: initialProducts,
}: Props) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [editingSize, setEditingSize] = useState<{
    id: string;
    size: string;
    qty: number;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);


  const copyToClipboard = async (id: string) => {
  await navigator.clipboard.writeText(id);
  setCopiedId(id);

  setTimeout(() => {
    setCopiedId(null);
  }, 1500);
};

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.categories?.name.toLowerCase().includes(search.toLowerCase()),
  );

  const getTotalStock = (sizeStock: Record<string, number> | null) => {
    if (!sizeStock) return 0;
    return Object.values(sizeStock).reduce((sum, qty) => sum + qty, 0);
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

  const handleDeleteSize = async (product: AdminProduct, size: string) => {
    if (!confirm(`Delete size "${size}" from "${product.name}"?`)) return;
    const sizeStock = {
      ...((product.size_stock as Record<string, number>) ?? {}),
    };
    const sizes = (product.sizes ?? []).filter((s) => s !== size);
    delete sizeStock[size];

    const { error } = await deleteSize(product.id, sizes, sizeStock);
    if (error) {
      alert("Failed to delete size");
    } else {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id
            ? {
                ...p,
                sizes,
                size_stock: sizeStock,
                stock: getTotalStock(sizeStock),
              }
            : p,
        ),
      );
    }
  };

  const handleUpdateSizeStock = async (
    product: AdminProduct,
    size: string,
    qty: number,
  ) => {
    const sizeStock = {
      ...((product.size_stock as Record<string, number>) ?? {}),
      [size]: qty,
    };
    const { error } = await updateSizeStock(product.id, sizeStock);
    if (error) {
      alert("Failed to update stock");
    } else {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id
            ? { ...p, size_stock: sizeStock, stock: getTotalStock(sizeStock) }
            : p,
        ),
      );
      setEditingSize(null);
    }
  };

  return (
    <div className="p-6 lg:p-8 bg-stone-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1">
            Manage
          </p>
          <h1
            className="text-[28px] font-light text-stone-800 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Products
          </h1>
        </div>
        <Link
          href={ROUTES.adminNewProduct}
          className="flex items-center gap-2 bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.12em] uppercase px-4 py-2.5 transition-colors duration-200"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
          Add Product
        </Link>
      </div>

      {/* Search + Stats */}
      <div className="flex items-center justify-between mb-5">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400"
            strokeWidth={1.5}
          />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 text-[12px] border border-stone-200 bg-white outline-none focus:border-stone-400 transition-colors w-64 tracking-wide"
          />
        </div>
        <p className="text-[12px] text-stone-400 tracking-wide">
          {filtered.length} of {products.length} products
        </p>
      </div>

      {/* Table */}
      <div className="bg-white border border-stone-200 overflow-hidden">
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
                  <td colSpan={7} className="text-center py-16">
                    <p
                      className="text-2xl font-light text-stone-300 mb-2"
                      style={{ fontFamily: "var(--font-cormorant)" }}
                    >
                      No products found
                    </p>
                    <p className="text-[12px] text-stone-400">
                      {search
                        ? "Try a different search"
                        : "Add your first product"}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((product) => {
                  const sizeStock =
                    (product.size_stock as Record<string, number>) ?? {};
                  const totalStock = getTotalStock(sizeStock);
                  const isExpanded = expandedId === product.id;

                  return (
                    <Fragment key={product.id}>
                      <tr
                        key={product.id}
                        className="border-b border-stone-50 hover:bg-stone-50 transition-colors"
                      >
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
                              {/* <p className="text-[10px] text-stone-400 font-mono">
                                {product.id.slice(0, 8)}...
                              </p> */}

<div className="flex items-center gap-2 group">
  <p
    className="text-[10px] text-stone-400 font-mono"
    title={product.id}
  >
    {product.id.slice(0, 6)}...{product.id.slice(-4)}
  </p>

  <button
  onClick={() => copyToClipboard(product.id)}
  className={`w-6 h-6 flex items-center justify-center rounded-sm transition-colors ${
    copiedId === product.id
      ? "text-black"
      : "text-stone-400 hover:text-stone-700 hover:bg-stone-100"
  }`}
  title={copiedId === product.id ? "Copied!" : "Copy ID"}
>
  {copiedId === product.id ? (
    <Check className="w-3 h-3" strokeWidth={1.5} />
  ) : (
    <Copy className="w-3 h-3" strokeWidth={1.5} />
  )}
</button>
</div>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="px-4 py-3">
                          <span className="text-[12px] text-stone-500 capitalize">
                            {product.categories?.name ?? "—"}
                          </span>
                        </td>

                        {/* Price */}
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

                        {/* Stock */}
                        <td className="px-4 py-3">
                          <span
                            className={`text-[12px] font-medium ${totalStock > 0 ? "text-emerald-600" : "text-red-500"}`}
                          >
                            {totalStock}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3">
                          <span
                            className={`text-[10px] tracking-[0.08em] uppercase px-2 py-1 rounded-sm ${product.is_active ? "bg-emerald-50 text-emerald-600" : "bg-stone-100 text-stone-400"}`}
                          >
                            {product.is_active ? "Active" : "Hidden"}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <Link
                              href={ROUTES.product(
                                product.gender,
                                product.categories?.slug ?? "uncategorized",
                                product.slug,
                              )}
                              target="_blank"
                              className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors"
                              title="View"
                            >
                              <ArrowRight
                                className="w-3.5 h-3.5"
                                strokeWidth={1.5}
                              />
                            </Link>

                            <button
                              onClick={() =>
                                handleToggleActive(
                                  product.id,
                                  product.is_active ?? true,
                                )
                              }
                              disabled={togglingId === product.id}
                              className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors disabled:opacity-40"
                              title={product.is_active ? "Hide" : "Show"}
                            >
                              {product.is_active ? (
                                <EyeOff
                                  className="w-3.5 h-3.5"
                                  strokeWidth={1.5}
                                />
                              ) : (
                                <Eye
                                  className="w-3.5 h-3.5"
                                  strokeWidth={1.5}
                                />
                              )}
                            </button>

                            <Link
                              href={`/admin/products/${product.id}/edit`}
                              className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors"
                              title="Edit"
                            >
                              <Edit className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </Link>

                            <button
                              onClick={() =>
                                handleDelete(product.id, product.name)
                              }
                              disabled={deletingId === product.id}
                              className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-sm transition-colors disabled:opacity-40"
                              title="Delete"
                            >
                              <Trash2
                                className="w-3.5 h-3.5"
                                strokeWidth={1.5}
                              />
                            </button>
                          </div>
                        </td>

                        {/* Expand */}
                        <td className="px-4 py-3">
                          <button
                            onClick={() =>
                              setExpandedId(isExpanded ? null : product.id)
                            }
                            className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors"
                            title="View sizes"
                          >
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                              strokeWidth={1.5}
                            />
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Sizes */}
                      {isExpanded && (
                        <tr
                          key={`${product.id}-sizes`}
                          className="bg-stone-50 border-b border-stone-100"
                        >
                          <td colSpan={7} className="px-4 py-4">
                            <div className="pl-14">
                              <p className="text-[10px] tracking-[0.16em] uppercase text-stone-400 mb-3">
                                Size Inventory
                              </p>
                              <div className="flex flex-col gap-2">
                                {(product.sizes ?? []).map((size) => {
                                  const qty = sizeStock[size] ?? 0;
                                  const isEditing =
                                    editingSize?.id === product.id &&
                                    editingSize?.size === size;

                                  return (
                                    <div
                                      key={size}
                                      className="flex items-center gap-4"
                                    >
                                      <span className="text-[12px] font-medium text-stone-700 w-12">
                                        {size}
                                      </span>

                                      {isEditing ? (
                                        <div className="flex items-center gap-2">
                                          <input
                                            type="number"
                                            min={0}
                                            value={editingSize.qty}
                                            onChange={(e) =>
                                              setEditingSize({
                                                ...editingSize,
                                                qty: Number(e.target.value),
                                              })
                                            }
                                            className="w-20 border border-stone-200 px-2 py-1 text-[12px] outline-none focus:border-stone-400"
                                          />
                                          <button
                                            onClick={() =>
                                              handleUpdateSizeStock(
                                                product,
                                                size,
                                                editingSize.qty,
                                              )
                                            }
                                            className="text-[11px] tracking-[0.08em] uppercase bg-stone-800 text-white px-3 py-1 hover:bg-black transition-colors"
                                          >
                                            Save
                                          </button>
                                          <button
                                            onClick={() => setEditingSize(null)}
                                            className="text-[11px] tracking-[0.08em] uppercase text-stone-400 hover:text-stone-700 transition-colors"
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-3">
                                          <span
                                            className={`text-[12px] font-medium w-16 ${qty === 0 ? "text-red-500" : qty <= 5 ? "text-amber-600" : "text-emerald-600"}`}
                                          >
                                            {qty} left
                                          </span>
                                          <button
                                            onClick={() =>
                                              setEditingSize({
                                                id: product.id,
                                                size,
                                                qty,
                                              })
                                            }
                                            className="text-[11px] tracking-[0.08em] uppercase text-stone-400 hover:text-stone-700 transition-colors flex items-center gap-1"
                                          >
                                            <Edit
                                              className="w-3 h-3"
                                              strokeWidth={1.5}
                                            />
                                            Edit
                                          </button>
                                          <button
                                            onClick={() =>
                                              handleDeleteSize(product, size)
                                            }
                                            className="text-[11px] tracking-[0.08em] uppercase text-stone-400 hover:text-red-500 transition-colors flex items-center gap-1"
                                          >
                                            <Trash2
                                              className="w-3 h-3"
                                              strokeWidth={1.5}
                                            />
                                            Remove
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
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
    </div>
  );
}
