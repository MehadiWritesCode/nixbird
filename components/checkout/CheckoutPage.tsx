"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/store/cartStore";
import { UserAddress } from "@/lib/queries/account";
import { BackLink } from "@/components/ui/BackLink";
import type { LocationState } from "@/hooks/useBangladeshLocation";
import { calculateShipping } from "@/constants/shipping_fee";

import { placeOrder } from "@/lib/actions/placeOrder";
import { AddressSection } from "./AddressSection";
import { PaymentSection } from "./PaymentSection";
import { NotesSection } from "./NotesSection";
import { OrderSummary } from "./OrderSummary";
import { SuccessScreen } from "./SuccessScreen";

// ─── Constants ────────────────────────────────────────────────────────────────

const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;
const BKASH_TRX_REGEX = /^[A-Z0-9]{8,20}$/i;

// ─── Types ────────────────────────────────────────────────────────────────────

export type PaymentMethod = "cod" | "bkash";

export type NewAddressFormState = {
  full_name: string;
  phone: string;
  label: "home" | "office" | "other";
  address_line: string;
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

  // useTransition — gives isPending for free, prevents double-submit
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
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [bkashTrxId, setBkashTrxId] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");

  const selectedAddressData = addresses.find((a) => a.id === selectedAddress);
  const shipping = calculateShipping(
    selectedAddressData?.district ?? "",
    totalPrice(),
  );
  const total = totalPrice() + shipping;
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

  // ── WhatsApp message generator ─────────────────────────────────────────────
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
    const msg = `🛍️ *New Order — Nixbird*\n\nOrder ID: #${oId.slice(0, 8).toUpperCase()}\n\n*Items:*\n${itemsText}\n\nSubtotal: ৳${totalPrice().toLocaleString()}\nShipping: ৳${shipping}\n*Total: ৳${total.toLocaleString()}*\n\n*Delivery Address:*\n${addressText}\n\n*Payment:* ${paymentText}${notes ? `\n\n*Notes:* ${notes}` : ""}`;
    return encodeURIComponent(msg);
  };

  // ── Address form validation ────────────────────────────────────────────────
  const validateNewAddress = () => {
    const errs: Record<string, string> = {};
    if (!newAddressForm.full_name.trim()) {
      errs.full_name = "Required";
    } else if (newAddressForm.full_name.trim().length < 2) {
      errs.full_name = "Name too short";
    }
    if (!newAddressForm.phone.trim()) {
      errs.phone = "Required";
    } else if (!BD_PHONE_REGEX.test(newAddressForm.phone.trim())) {
      errs.phone = "Enter a valid BD number (01XXXXXXXXX)";
    }
    if (!newAddressForm.address_line.trim()) {
      errs.address_line = "Required";
    } else if (newAddressForm.address_line.trim().length < 5) {
      errs.address_line = "Please enter a more detailed address";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ── Client-side order validation ───────────────────────────────────────────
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
    }

    setAddressLoading(false);
  };

  // ── Place order ────────────────────────────────────────────────────────────
  const handlePlaceOrder = () => {
    if (isPending) return; // hard guard against double-submit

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

  // ── WhatsApp resend (success screen only) ──────────────────────────────────
  const handleOpenWhatsApp = () => {
    window.open(
      `https://wa.me/${whatsappNumber}?text=${generateWhatsAppMessage(orderId)}`,
      "_blank",
    );
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  if (success) {
    return (
      <SuccessScreen orderId={orderId} onOpenWhatsApp={handleOpenWhatsApp} />
    );
  }

  return (
    <div
      className={`min-h-screen bg-white transition-opacity duration-200 ${
        isPending ? "opacity-60 pointer-events-none select-none" : ""
      }`}
    >
      {/* ── HEADER ──────────────────────────────────────────────── */}
      <header className="w-full border-b border-zinc-100">
        <div className="max-w-5xl xl:max-w-6xl mx-auto px-5 sm:px-8 xl:px-12 py-5 sm:py-6 flex items-center justify-between">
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

      {/* ── MAIN ────────────────────────────────────────────────── */}
      <main className="max-w-5xl xl:max-w-6xl mx-auto px-0 sm:px-8 xl:px-12 py-0 sm:py-12 pb-24 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px] gap-0 lg:gap-14 items-start">
          {/* LEFT */}
          <div className="divide-y divide-zinc-100 lg:divide-y-0 lg:flex lg:flex-col lg:gap-10">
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
            <NotesSection notes={notes} setNotes={setNotes} />
          </div>

          {/* RIGHT */}
          <OrderSummary
            items={items}
            totalPrice={totalPrice()}
            shipping={shipping}
            total={total}
            error={error}
            loading={isPending}
            onPlaceOrder={handlePlaceOrder}
            onOpenWhatsApp={handlePlaceOrder} // WhatsApp also goes through full order flow
            selectedDistrict={selectedAddressData?.district ?? ""}
          />
        </div>
      </main>
    </div>
  );
}
