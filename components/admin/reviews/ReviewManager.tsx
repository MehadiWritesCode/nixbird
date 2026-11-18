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

import { useState } from "react";
import { Search, Star, Trash2 } from "lucide-react";
import { AdminReview } from "@/lib/queries/admin";
import { deleteReview } from "@/lib/actions/adminActions/deleteReview";

export default function AdminReviewsClient({
  reviews: initialReviews,
}: {
  reviews: AdminReview[];
}) {
  const [reviews, setReviews] = useState(initialReviews);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    setDeletingId(id);
    const { error } = await deleteReview(id);
    if (error) {
      alert("Failed to delete review");
    } else {
      setReviews((prev) => prev.filter((r) => r.id !== id));
    }
    setDeletingId(null);
  };

  const filtered = reviews.filter((r) => {
    const name = r.profiles?.full_name ?? r.guest_name ?? "";
    const product = (r.products as { name?: string } | null)?.name ?? "";
    const q = search.toLowerCase();
    return name.toLowerCase().includes(q) || product.toLowerCase().includes(q);
  });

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
            Reviews
          </h1>
        </div>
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
            placeholder="Search by name or product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 text-[12px] border border-stone-200 bg-white outline-none focus:border-stone-400 transition-colors w-full sm:w-64 tracking-wide"
          />
        </div>
        <p className="text-[12px] text-stone-400 tracking-wide shrink-0">
          {filtered.length} of {reviews.length}
        </p>
      </div>

      {/* Table — Desktop */}
      <div className="hidden md:block bg-white border border-stone-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-stone-100">
              {["Reviewer", "Product", "Rating", "Comment", "Date", ""].map(
                (h, i) => (
                  <th
                    key={i}
                    className="text-left px-4 py-3 text-[10px] tracking-[0.14em] uppercase text-stone-400 font-normal"
                  >
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="text-center py-16">
                    <p
                      className="text-2xl font-light text-stone-300 mb-2"
                      style={{ fontFamily: "var(--font-cormorant)" }}
                    >
                      No reviews found
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((review) => {
                const name =
                  review.profiles?.full_name ?? review.guest_name ?? "Guest";
                const productName =
                  (review.products as { name?: string } | null)?.name ?? "—";
                const date = new Date(
                  review.created_at ?? "",
                ).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                });

                return (
                  <tr
                    key={review.id}
                    className="border-b border-stone-50 hover:bg-stone-50 transition-colors"
                  >
                    {/* Reviewer */}
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[13px] text-stone-700 font-medium tracking-wide">
                          {name}
                        </span>
                        {review.is_verified_purchase && (
                          <span className="text-[9px] tracking-[0.1em] uppercase text-stone-400 border border-stone-200 px-1.5 py-0.5 self-start">
                            Verified
                          </span>
                        )}
                        {!review.user_id && (
                          <span className="text-[9px] tracking-[0.1em] uppercase text-amber-500">
                            Guest
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Product */}
                    <td className="px-4 py-3">
                      <span className="text-[12px] text-stone-500 tracking-wide">
                        {productName}
                      </span>
                    </td>

                    {/* Rating */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3 h-3 ${review.rating >= star ? "fill-stone-700 text-stone-700" : "text-stone-200"}`}
                            strokeWidth={1}
                          />
                        ))}
                        <span className="text-[11px] text-stone-400 ml-1">
                          {review.rating}
                        </span>
                      </div>
                    </td>

                    {/* Comment */}
                    <td className="px-4 py-3 max-w-xs">
                      <p className="text-[12px] text-stone-500 line-clamp-2 tracking-wide">
                        {review.comment ?? (
                          <span className="text-stone-300 italic">
                            No comment
                          </span>
                        )}
                      </p>
                    </td>

                    {/* Date */}
                    <td className="px-4 py-3">
                      <span className="text-[11px] text-stone-400 tracking-wide whitespace-nowrap">
                        {date}
                      </span>
                    </td>

                    {/* Delete */}
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDelete(review.id)}
                        disabled={deletingId === review.id}
                        className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-sm transition-colors disabled:opacity-40"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Cards — Mobile */}
      <div className="md:hidden flex flex-col gap-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-stone-200 py-16 text-center">
            <p
              className="text-2xl font-light text-stone-300"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              No reviews found
            </p>
          </div>
        ) : (
          filtered.map((review) => {
            const name =
              review.profiles?.full_name ?? review.guest_name ?? "Guest";
            const productName =
              (review.products as { name?: string } | null)?.name ?? "—";
            const date = new Date(review.created_at ?? "").toLocaleDateString(
              "en-GB",
              {
                day: "numeric",
                month: "short",
                year: "numeric",
              },
            );

            return (
              <div
                key={review.id}
                className="bg-white border border-stone-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <span className="text-[13px] text-stone-700 font-medium tracking-wide">
                      {name}
                    </span>
                    <span className="text-[11px] text-stone-400 tracking-wide">
                      {productName}
                    </span>
                    <div className="flex items-center gap-0.5 mt-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3 h-3 ${review.rating >= star ? "fill-stone-700 text-stone-700" : "text-stone-200"}`}
                          strokeWidth={1}
                        />
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(review.id)}
                    disabled={deletingId === review.id}
                    className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-sm transition-colors disabled:opacity-40 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>

                {review.comment && (
                  <p className="mt-3 pt-3 border-t border-stone-100 text-[12px] text-stone-500 leading-relaxed tracking-wide">
                    {review.comment}
                  </p>
                )}

                <div className="flex items-center gap-3 mt-3">
                  <span className="text-[11px] text-stone-300 tracking-wide">
                    {date}
                  </span>
                  {review.is_verified_purchase && (
                    <span className="text-[9px] tracking-[0.1em] uppercase text-stone-400 border border-stone-200 px-1.5 py-0.5">
                      Verified
                    </span>
                  )}
                  {!review.user_id && (
                    <span className="text-[9px] tracking-[0.1em] uppercase text-amber-500">
                      Guest
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
