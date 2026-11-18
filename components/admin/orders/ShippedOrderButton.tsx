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
import { Truck, Loader2, Check } from "lucide-react";

interface Props {
  orderId: string;
  alreadyShipped: boolean;
  trackingCode?: string | null;
  onSuccess?: (trackingCode: string) => void;
}

export function ShipOrderButton({
  orderId,
  alreadyShipped,
  trackingCode,
  onSuccess,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [shipped, setShipped] = useState(alreadyShipped);
  const [code, setCode] = useState(trackingCode ?? null);
  const [error, setError] = useState<string | null>(null);

  const handleShip = async () => {
    if (!confirm("এই order টি Steadfast-এ ship করবেন?")) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/steadfast/ship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setShipped(true);
      setCode(data.tracking_code);
      onSuccess?.(data.tracking_code);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  if (shipped && code) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-emerald-600 text-[11px] tracking-wide">
          <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span className="font-medium">Shipped</span>
        </div>
        <span className="text-[10px] text-stone-400 font-mono">{code}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={handleShip}
        disabled={loading}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 text-white text-[11px] tracking-[0.08em] uppercase hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Truck className="w-3.5 h-3.5" />
        )}
        {loading ? "Shipping..." : "Ship via Steadfast"}
      </button>
      {error && <p className="text-[10px] text-red-500">{error}</p>}
    </div>
  );
}
