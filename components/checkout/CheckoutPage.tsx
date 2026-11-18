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

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/store/cartStore";
import { UserAddress } from "@/lib/queries/account";
import { BackLink } from "@/components/ui/shared/BackLink";
import type { LocationState } from "@/hooks/useBangladeshLocation";
import { calculateShipping } from "@/constants/shipping_fee";
import {
  validateAddress,
  type AddressValidationErrors,
} from "@/lib/validator/address";

import { placeOrder } from "@/lib/actions/userActions/placeOrder";
import { AddressSection } from "./address/AddressSection";
import { PaymentSection } from "./checkoutSections/PaymentSection";
import { NotesSection } from "./checkoutSections/NotesSection";
import { OrderSummary } from "./checkoutSections/OrderSummary";
import { SuccessScreen } from "./ui/SuccessScreen";
import CouponInput from "./checkoutSections/CouponInput";
import { botError, botSuccess } from "../ui/shared/FloatingContact";

// ─── Constants ────────────────────────────────────────────────────────────────

const BKASH_TRX_REGEX = /^[A-Z0-9]{8,20}$/i;

// ─── Types ────────────────────────────────────────────────────────────────────

export type PaymentMethod = "cod" | "bkash";

export type NewAddressFormState = {
  full_name: string;
  phone: string;
  label: "home" | "office" | "other";
  address_line: string;
};

type AppliedCoupon = {
  couponId: string;
  discountAmount: number;
};

type Props = { addresses: UserAddress[]; userId: string };

const EMPTY_LOCATION: LocationState = {
  divisionId: "",
  division: "",
  districtId: "",
  district: "",
  upazilaId: "",
  upazila: "",
  unionId: "",
  union_name: "",
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function CheckoutPage({ addresses, userId }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const { items, totalPrice, clearCart } = useCartStore();

  const [isPending, startTransition] = useTransition();

  const [selectedAddress, setSelectedAddress] = useState<string>(
    addresses.find((a) => a.is_default)?.id ?? addresses[0]?.id ?? "",
  );
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);
  const [newLocation, setNewLocation] = useState<LocationState>(EMPTY_LOCATION);
  const [newAddressForm, setNewAddressForm] = useState<NewAddressFormState>({
    full_name: "",
    phone: "",
    label: "home",
    address_line: "",
  });
  const [formErrors, setFormErrors] = useState<AddressValidationErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [bkashTrxId, setBkashTrxId] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");

  // ── Coupon state ───────────────────────────────────────────────────────────
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
    null,
  );

  // ── Derived totals ─────────────────────────────────────────────────────────
  const selectedAddressData = addresses.find((a) => a.id === selectedAddress);
  const subtotal = totalPrice();
  const shipping = calculateShipping(
    selectedAddressData?.district ?? "",
    subtotal,
  );
  const discount = appliedCoupon?.discountAmount ?? 0;
  const total = subtotal + shipping - discount;

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

  // ── WhatsApp message ───────────────────────────────────────────────────────
  const generateWhatsAppMessage = (oId: string) => {
    const itemsText = items
      .map(
        (i) =>
          `• ${i.name} (${i.size}, ${i.color}) x${i.quantity} = ৳${(i.price * i.quantity).toLocaleString()}`,
      )
      .join("\n");
    const addr = selectedAddressData;
    const addressText = addr
      ? `${addr.full_name}, ${addr.phone}\n${addr.address_line}, ${[addr.upazila, addr.district, addr.division].filter(Boolean).join(", ")}`
      : "No address";
    const paymentText =
      paymentMethod === "bkash"
        ? `bKash TRX ID: ${bkashTrxId}`
        : "Cash on Delivery";
    const discountText = discount > 0 ? `\nDiscount: -৳${discount}` : "";
    const msg = `🛍️ *New Order — Nixbird*\n\nOrder ID: #${oId.slice(0, 8).toUpperCase()}\n\n*Items:*\n${itemsText}\n\nSubtotal: ৳${subtotal.toLocaleString()}${discountText}\nShipping: ৳${shipping}\n*Total: ৳${total.toLocaleString()}*\n\n*Delivery Address:*\n${addressText}\n\n*Payment:* ${paymentText}${notes ? `\n\n*Notes:* ${notes}` : ""}`;
    return encodeURIComponent(msg);
  };

  // ── Address form validation ────────────────────────────────────────────────
  const validateNewAddress = (): boolean => {
    const errors = validateAddress({
      full_name: newAddressForm.full_name,
      phone: newAddressForm.phone,
      address_line: newAddressForm.address_line,
      label: newAddressForm.label,
    });
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ── Order validation ───────────────────────────────────────────────────────
  const validateOrder = (): string | null => {
    if (items.length === 0) return "Your cart is empty.";
    if (!selectedAddress) return "Please select a delivery address.";
    if (paymentMethod === "bkash") {
      const trx = bkashTrxId.trim();
      if (!trx) return "Please enter your bKash Transaction ID.";
      if (!BKASH_TRX_REGEX.test(trx))
        return "Invalid bKash TRX ID. Must be 8–20 alphanumeric characters.";
    }
    return null;
  };

  // ── Save new address ───────────────────────────────────────────────────────
  const handleAddAddress = async () => {
    if (!validateNewAddress()) return;
    setAddressLoading(true);

    const { data } = await supabase
      .from("addresses")
      .insert({
        full_name: newAddressForm.full_name.trim(),
        phone: newAddressForm.phone.trim(),
        label: newAddressForm.label,
        address_line: newAddressForm.address_line.trim(),
        division: newLocation.division,
        district: newLocation.district,
        upazila: newLocation.upazila,
        union_name: newLocation.union_name,
        user_id: userId,
      })
      .select()
      .single();

    if (data) {
      setSelectedAddress(data.id);
      setShowAddAddress(false);
      setNewAddressForm({
        full_name: "",
        phone: "",
        label: "home",
        address_line: "",
      });
      setNewLocation(EMPTY_LOCATION);
      setFormErrors({});
      router.refresh();
      botSuccess();
    } else {
      botError(); //
    }

    setAddressLoading(false);
  };

  // ── Place order ────────────────────────────────────────────────────────────
  const handlePlaceOrder = () => {
    if (isPending) return;

    const validationError = validateOrder();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");

    startTransition(async () => {
      const result = await placeOrder({
        addressId: selectedAddress,
        paymentMethod,
        bkashTrxId: bkashTrxId.trim(),
        notes: notes.trim(),
        items,
        couponId: appliedCoupon?.couponId,
        discountAmount: appliedCoupon?.discountAmount,
      });

      if (!result.success) {
        setError(result.error);
        return;
      }

      clearCart();
      setOrderId(result.orderId);
      setSuccess(true);

      window.open(
        `https://wa.me/${whatsappNumber}?text=${generateWhatsAppMessage(result.orderId)}`,
        "_blank",
      );
    });
  };

  const handleOpenWhatsApp = () => {
    window.open(
      `https://wa.me/${whatsappNumber}?text=${generateWhatsAppMessage(orderId)}`,
      "_blank",
    );
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  if (success) {
    return (
      <SuccessScreen
        orderId={orderId}
        onOpenWhatsApp={handleOpenWhatsApp}
        orderTotal={total}
        orderItems={items.map((i) => ({
          productId: i.id,
          quantity: i.quantity,
          price: i.price,
        }))}
        userPhone={selectedAddressData?.phone}
      />
    );
  }

  return (
    <div
      className={`min-h-screen bg-white transition-opacity duration-200 ${
        isPending ? "opacity-60 pointer-events-none select-none" : ""
      }`}
    >
      {/* ── Header ── */}
      <header className="w-full border-b border-zinc-100">
        <div className="max-w-6xl xl:max-w-7xl 2xl:max-w-[1440px] mx-auto px-2 sm:px-10 xl:px-16 2xl:px-24 py-5 sm:py-6 flex items-center justify-between">
          <BackLink />
          <div className="hidden sm:flex items-center gap-1 text-[9px] tracking-[0.2em] uppercase">
            <span className="text-zinc-900 font-semibold">Address</span>
            <span className="mx-2 text-zinc-200">——</span>
            <span className="text-zinc-400">Payment</span>
            <span className="mx-2 text-zinc-200">——</span>
            <span className="text-zinc-400">Confirm</span>
          </div>
          <h1
            className="text-[28px] sm:text-[36px] font-light text-zinc-900 leading-none"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Checkout
          </h1>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="max-w-6xl xl:max-w-7xl 2xl:max-w-[1440px] mx-auto px-0 sm:px-10 xl:px-16 2xl:px-24 py-0 sm:py-14 pb-24 sm:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_420px] 2xl:grid-cols-[1fr_480px] gap-0 lg:gap-16 xl:gap-20 2xl:gap-28 items-start">
          {/* ── Left column ── */}
          <div className="divide-y divide-zinc-100 lg:divide-y-0 lg:flex lg:flex-col lg:gap-10 xl:gap-14">
            <AddressSection
              addresses={addresses}
              selectedAddress={selectedAddress}
              setSelectedAddress={setSelectedAddress}
              showAddAddress={showAddAddress}
              setShowAddAddress={setShowAddAddress}
              newAddressForm={newAddressForm}
              setNewAddressForm={setNewAddressForm}
              newLocation={newLocation}
              setNewLocation={setNewLocation}
              formErrors={formErrors}
              setFormErrors={setFormErrors}
              addressLoading={addressLoading}
              onSaveAddress={handleAddAddress}
            />
            <PaymentSection
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              bkashTrxId={bkashTrxId}
              setBkashTrxId={setBkashTrxId}
            />
            {/* ── Coupon ── */}
            <CouponInput
              userId={userId}
              orderTotal={subtotal}
              onCouponApplied={(couponId, discountAmount) =>
                setAppliedCoupon({ couponId, discountAmount })
              }
              onCouponRemoved={() => setAppliedCoupon(null)}
            />
            <NotesSection notes={notes} setNotes={setNotes} />
          </div>

          {/* ── Right column — sticky sidebar ── */}
          <div className="lg:sticky lg:top-8 xl:top-10">
            <OrderSummary
              items={items}
              totalPrice={subtotal}
              shipping={shipping}
              discount={discount}
              total={total}
              error={error}
              loading={isPending}
              onPlaceOrder={handlePlaceOrder}
              onOpenWhatsApp={handlePlaceOrder}
              selectedDistrict={selectedAddressData?.district ?? ""}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
