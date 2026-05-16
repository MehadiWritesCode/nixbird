"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/store/cartStore";
import { UserAddress } from "@/lib/queries/account";
import { BackLink } from "@/components/ui/BackLink";
import type { LocationState } from "@/hooks/useBangladeshLocation";
import { calculateShipping } from "@/constants/shipping_fee";

import { placeOrder } from "@/app/actions/placeOrder";
import { AddressSection } from "./AddressSection";
import { PaymentSection } from "./PaymentSection";
import { NotesSection } from "./NotesSection";
import { OrderSummary } from "./OrderSummary";
import { SuccessScreen } from "./SuccessScreen";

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

  const validateNewAddress = () => {
    const errs: Record<string, string> = {};
    if (!newAddressForm.full_name.trim()) errs.full_name = "Required";
    if (!newAddressForm.phone.trim()) errs.phone = "Required";
    else if (!/^01[3-9]\d{8}$/.test(newAddressForm.phone.trim()))
      errs.phone = "Enter valid BD number";
    if (!newAddressForm.address_line.trim()) errs.address_line = "Required";
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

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

  const handlePlaceOrder = () => {
    if (isPending) return; // hard guard against double-submit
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

  if (success) {
    return (
      <SuccessScreen
        orderId={orderId}
        onOpenWhatsApp={() =>
          window.open(
            `https://wa.me/${whatsappNumber}?text=${generateWhatsAppMessage(orderId)}`,
            "_blank",
          )
        }
      />
    );
  }

  return (
    // Entire page fades + pointer-events disabled while order is submitting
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
            selectedDistrict={selectedAddressData?.district ?? ""}
          />
        </div>
      </main>
    </div>
  );
}
