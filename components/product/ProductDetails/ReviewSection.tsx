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

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "../../auth/hooks/useAuth";

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  guest_name: string | null;
  is_verified_purchase: boolean;
  created_at: string;
  profiles: { full_name: string | null } | null;
}

export default function ReviewSection({ productId }: { productId: string }) {
  const supabase = createClient();
  const { user } = useAuth();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [guestName, setGuestName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function fetchReviews() {
    const { data } = await supabase
      .from("reviews")
      .select(
        "id, rating, comment, guest_name, is_verified_purchase, created_at, profiles(full_name)",
      )
      .eq("product_id", productId)
      .order("created_at", { ascending: false });

    setReviews((data as Review[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  async function handleSubmit() {
    if (rating === 0) return setError("Please select a rating.");
    if (!user && !guestName.trim()) return setError("Please enter your name.");

    setSubmitting(true);
    setError("");

    const { error: err } = await supabase.from("reviews").insert({
      product_id: productId,
      user_id: user?.id ?? null,
      guest_name: user ? null : guestName.trim(),
      rating,
      comment: comment.trim() || null,
    });

    if (err) {
      setError("Something went wrong. Please try again.");
    } else {
      setSuccess(true);
      setShowForm(false);
      setRating(0);
      setComment("");
      setGuestName("");
      fetchReviews();
    }
    setSubmitting(false);
  }

  const avgRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  return (
    <div className="w-full max-w-3xl">
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <h2
            className="text-[28px] sm:text-[32px] font-light text-stone-800 tracking-wide leading-tight"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Customer Reviews
          </h2>
          {reviews.length > 0 && (
            <div className="flex items-center gap-2.5 mt-2">
              <StarDisplay rating={Math.round(avgRating)} />
              <span className="text-[12px] tracking-wide text-stone-400">
                {avgRating.toFixed(1)}&nbsp;&middot;&nbsp;{reviews.length}{" "}
                {reviews.length === 1 ? "review" : "reviews"}
              </span>
            </div>
          )}
        </div>

        {!showForm && (
          <button
            onClick={() => {
              setShowForm(true);
              setSuccess(false);
            }}
            className="
              self-start sm:self-auto
              text-[10px] tracking-[0.18em] uppercase
              border border-stone-800 text-stone-800
              px-5 py-2.5
              hover:bg-stone-800 hover:text-white
              transition-colors duration-200
              [-webkit-tap-highlight-color:transparent]
              whitespace-nowrap
            "
          >
            Write a Review
          </button>
        )}
      </div>

      {/* ── Rating Breakdown ────────────────────────────────── */}
      {reviews.length > 0 && (
        <div className="flex flex-col gap-2 mb-10">
          {ratingCounts.map(({ star, count }) => (
            <div key={star} className="flex items-center gap-3">
              <span
                className="text-[11px] text-stone-400 tabular-nums"
                style={{ minWidth: 8 }}
              >
                {star}
              </span>
              <div className="flex-1 h-px bg-stone-100 relative overflow-hidden">
                <span
                  className="absolute left-0 top-0 h-full bg-stone-700 transition-all duration-500 ease-out"
                  style={{
                    width: reviews.length
                      ? `${(count / reviews.length) * 100}%`
                      : "0%",
                  }}
                />
              </div>
              <span
                className="text-[11px] text-stone-300 tabular-nums"
                style={{ minWidth: 12, textAlign: "right" }}
              >
                {count}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* ── Success Message ──────────────────────────────────── */}
      {success && (
        <p className="text-[12px] tracking-wide text-stone-500 mb-8 pb-6 border-b border-stone-100">
          Thank you — your review has been submitted.
        </p>
      )}

      {/* ── Review Form ─────────────────────────────────────── */}
      {showForm && (
        <div className="border border-stone-200 p-5 sm:p-7 mb-10">
          <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400 mb-6">
            Your Review
          </p>

          {/* Star picker — fixed height so hover never causes layout shift */}
          <div className="flex gap-1.5 mb-5" style={{ height: 28 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setRating(star);
                }}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="focus:outline-none select-none"
                style={{
                  WebkitTapHighlightColor: "transparent",
                  touchAction: "manipulation",
                  lineHeight: 1,
                  padding: "0 2px",
                }}
              >
                <span
                  className={`text-xl leading-none transition-colors duration-150 ${
                    (hoverRating || rating) >= star
                      ? "text-stone-800"
                      : "text-stone-200"
                  }`}
                  style={{ fontFamily: "var(--font-cormorant)" }}
                >
                  ★
                </span>
              </button>
            ))}
          </div>

          {/* Guest name */}
          {!user && (
            <input
              type="text"
              placeholder="Your name *"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              className="
                w-full border-b border-stone-200
                px-0 py-2.5
                text-stone-700
                placeholder:text-stone-300
                bg-transparent
                outline-none
                focus:border-stone-500
                transition-colors duration-200
                mb-4
              "
              style={{
                fontSize: 16,
                scrollMarginTop: "1rem",
              }}
            />
          )}

          <textarea
            placeholder="Share your experience... (optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            className="
              w-full border-b border-stone-200
              px-0 py-2.5
              text-stone-700
              placeholder:text-stone-300
              bg-transparent
              outline-none
              focus:border-stone-500
              transition-colors duration-200
              resize-none
              mb-5
            "
            style={{
              fontSize: 16,
              scrollMarginTop: "1rem",
            }}
          />

          {error && (
            <p className="text-[11px] tracking-wide text-red-400 mb-4">
              {error}
            </p>
          )}

          <div className="flex items-center gap-5">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="
                text-[10px] tracking-[0.18em] uppercase
                bg-stone-800 text-white
                px-6 py-2.5
                hover:bg-black
                disabled:opacity-40 disabled:cursor-not-allowed
                transition-colors duration-150
                [-webkit-tap-highlight-color:transparent]
              "
            >
              {submitting ? "Submitting..." : "Submit"}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="
                text-[10px] tracking-[0.18em] uppercase
                text-stone-400
                hover:text-stone-700
                transition-colors duration-150
                [-webkit-tap-highlight-color:transparent]
              "
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Reviews List ─────────────────────────────────────── */}
      {loading ? (
        <div className="flex flex-col gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="py-5 border-b border-stone-100 animate-pulse"
            >
              <div className="h-3 w-24 bg-stone-100 rounded mb-3" />
              <div className="h-2 w-16 bg-stone-100 rounded mb-3" />
              <div className="h-2 w-full bg-stone-50 rounded mb-2" />
              <div className="h-2 w-3/4 bg-stone-50 rounded" />
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-[12px] tracking-[0.14em] uppercase text-stone-500 py-4">
          No reviews yet — be the first
        </p>
      ) : (
        <div className="flex flex-col">
          {reviews.map((review) => {
            const name =
              review.profiles?.full_name ?? review.guest_name ?? "Anonymous";
            const date = new Date(review.created_at).toLocaleDateString(
              "en-GB",
              {
                year: "numeric",
                month: "long",
                day: "numeric",
              },
            );

            return (
              <div
                key={review.id}
                className="py-6 border-b border-stone-100 last:border-b-0"
              >
                {/* Top row */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 mb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[13px] font-medium text-stone-700 tracking-wide">
                      {name}
                    </span>
                    {review.is_verified_purchase && (
                      <span className="text-[9px] tracking-[0.12em] uppercase text-stone-400 border border-stone-200 px-1.5 py-0.5">
                        Verified
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-stone-300 tracking-wide shrink-0">
                    {date}
                  </span>
                </div>

                <StarDisplay rating={review.rating} />

                {review.comment && (
                  <p className="mt-3 text-[13px] text-stone-500 leading-[1.8] tracking-wide">
                    {review.comment}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`text-sm leading-none ${
            rating >= star ? "text-stone-700" : "text-stone-200"
          }`}
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          ★
        </span>
      ))}
    </div>
  );
}
