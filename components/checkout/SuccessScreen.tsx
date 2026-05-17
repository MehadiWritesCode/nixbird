"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CheckCircle, MessageCircle, ArrowRight } from "lucide-react";
import { BackLink } from "@/components/ui/BackLink";
import { ROUTES } from "@/constants/routes";
import { useServerTrack } from "@/hooks/ss-tracking/useServerTrack";

type Props = {
  orderId: string;
  orderTotal?: number;
  orderItems?: { productId: string; quantity: number; price: number }[];
  userEmail?: string;
  userPhone?: string;
  whatsappNumber?: string;
  onOpenWhatsApp: () => void;
};

export function SuccessScreen({
  orderId,
  orderTotal,
  orderItems,
  userEmail,
  userPhone,
  onOpenWhatsApp,
}: Props) {
  const { track } = useServerTrack();

  useEffect(() => {
    track("Purchase", {
      customData: {
        orderId,
        value: orderTotal,
        currency: "BDT",
        contentIds: orderItems?.map((i) => i.productId),
        contents: orderItems?.map((i) => ({
          id: i.productId,
          quantity: i.quantity,
          itemPrice: i.price,
        })),
        numItems: orderItems?.length,
      },
      userData: {
        email: userEmail,
        phone: userPhone,
      },
    });
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="px-4 sm:px-8 pt-6">
        <BackLink />
      </div>
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-sm w-full text-center py-16">
          <div className="relative w-14 h-14 mx-auto mb-8">
            <div className="w-14 h-14 border border-stone-200 rounded-full flex items-center justify-center bg-stone-50">
              <CheckCircle
                className="w-5 h-5 text-[#c4a882]"
                strokeWidth={1.5}
              />
            </div>
            <div className="absolute inset-0 border border-stone-100 rounded-full scale-[1.35] opacity-50" />
          </div>

          <p className="text-[10px] tracking-[0.24em] uppercase text-[#c4a882] mb-3 font-medium">
            Order Confirmed
          </p>
          <h1
            className="text-[42px] font-light text-stone-800 leading-tight mb-3 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Thank You.
          </h1>
          <p className="text-[12px] text-stone-500 mb-1 tracking-wide">
            Order{" "}
            <span className="font-mono text-stone-700 tracking-wider">
              #{orderId.slice(0, 8).toUpperCase()}
            </span>
          </p>
          <p className="text-[13px] text-stone-400 leading-relaxed tracking-wide mb-10 max-w-[260px] mx-auto">
            WhatsApp has opened to confirm your order. Please send the message
            to complete.
          </p>

          <div className="w-px h-8 bg-stone-100 mx-auto mb-8" />

          <button
            onClick={onOpenWhatsApp}
            className="w-full flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1fb558] active:scale-[0.99] text-white text-[10px] tracking-[0.2em] uppercase py-4 transition-all duration-150 mb-3"
          >
            <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
            Open WhatsApp
          </button>

          <Link
            href={ROUTES.orders}
            className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.16em] uppercase text-stone-500 hover:text-stone-800 transition-colors py-2 group"
          >
            View My Orders
            <ArrowRight
              className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-150"
              strokeWidth={1.5}
            />
          </Link>
        </div>
      </div>
    </div>
  );
}
