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

import { useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useCartStore } from "@/store/cartStore";
import DrawerTransition from "@/components/ui/shared/DrawerTransition";
import { CartDrawerEmptyState } from "./ui/drawer/CartDrawerEmptyState";
import { CartDrawerItem } from "./ui/drawer/CartDrawerItem";
import { CartDrawerFooter } from "./ui/drawer/CartDrawerFooter";

const CLOSE_ANIMATION_MS = 400;

type CartDrawerProps = {
  open: boolean;
  onClose: () => void;
};

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const router = useRouter();
  const {
    items,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    totalItems,
    totalPrice,
  } = useCartStore();

  const total = totalPrice();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const navigateAfterClose = useCallback(
    (route: string) => {
      onClose();
      setTimeout(() => router.push(route), CLOSE_ANIMATION_MS);
    },
    [onClose, router],
  );

  const goCheckout = useCallback(
    () => navigateAfterClose(ROUTES.checkout),
    [navigateAfterClose],
  );
  const goFullCart = useCallback(
    () => navigateAfterClose(ROUTES.cart),
    [navigateAfterClose],
  );

  return (
    <DrawerTransition
      open={open}
      onClose={onClose}
      side="right"
      width={390}
      zIndex={50}
      animationDuration={400}
      drawerStyle={{ maxWidth: "100%" }}
      enableSwipeToClose
      swipeThreshold={90}
    >
      {({ handleClose }) => (
        <>
          <div className="flex justify-center pt-3 pb-1 sm:hidden shrink-0">
            <div className="w-9 h-[3px] rounded-full bg-black/10" />
          </div>

          <div className="flex items-center justify-between px-6 py-3 border-b border-black/10 shrink-0">
            <h2
              className="text-[18px] font-normal text-black leading-none"
              style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
            >
              Shopping Bag
            </h2>
            <button
              onClick={handleClose}
              aria-label="Close cart"
              className="w-10 h-10 flex items-center justify-center text-black hover:bg-black/5 transition-all duration-150 rounded-sm"
            >
              <X size={20} strokeWidth={2} />
            </button>
          </div>

          {items.length === 0 ? (
            <CartDrawerEmptyState onClose={handleClose} />
          ) : (
            <>
              <div className="flex-1 overflow-y-auto overscroll-contain">
                <div className="divide-y divide-black/10">
                  {items.map((item) => (
                    <CartDrawerItem
                      key={`${item.id}-${item.size}-${item.color}`}
                      item={item}
                      onRemove={removeItem}
                      onIncrease={increaseQuantity}
                      onDecrease={decreaseQuantity}
                      onClose={handleClose}
                    />
                  ))}
                </div>
              </div>
              <CartDrawerFooter
                total={total}
                itemCount={totalItems()}
                onCheckout={goCheckout}
                onViewCart={goFullCart}
              />
            </>
          )}
        </>
      )}
    </DrawerTransition>
  );
}
