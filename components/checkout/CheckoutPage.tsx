"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/store/cartStore";
import { UserAddress } from "@/lib/queries/account";
import { BackLink } from "@/components/ui/BackLink";
import type { LocationState } from "@/hooks/useBangladeshLocation";
import { calculateShipping } from "@/constants/shipping_fee";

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
  const [loading, setLoading] = useState(false);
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

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      setError("Please select a delivery address");
      return;
    }
    if (paymentMethod === "bkash" && !bkashTrxId.trim()) {
      setError("Please enter your bKash Transaction ID");
      return;
    }
    if (items.length === 0) {
      setError("Your cart is empty");
      return;
    }

    setLoading(true);
    setError("");

    const variantIds = items.map((i) => i.variantId);
    const { data: variants, error: variantFetchError } = await supabase
      .from("product_variants")
      .select("id, stock")
      .in("id", variantIds);

    if (variantFetchError || !variants) {
      setError("Could not verify stock. Please try again.");
      setLoading(false);
      return;
    }

    for (const item of items) {
      const variant = variants.find((v) => v.id === item.variantId);
      if (!variant || variant.stock < item.quantity) {
        setError(
          `"${item.name}" (${item.size}, ${item.color}) এর পর্যাপ্ত স্টক নেই।`,
        );
        setLoading(false);
        return;
      }
    }

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        address_id: selectedAddress,
        status: "pending",
        total_price: total,
        notes: notes.trim() || null,
      })
      .select()
      .single();

    if (orderError || !order) {
      setError("Failed to place order. Please try again.");
      setLoading(false);
      return;
    }

    const { error: itemsError } = await supabase.from("order_items").insert(
      items.map((item) => ({
        order_id: order.id,
        product_id: item.id,
        variant_id: item.variantId,
        product_name: item.name,
        product_image: item.image,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        price: item.price,
      })),
    );

    if (itemsError) {
      setError("Failed to save order items.");
      setLoading(false);
      return;
    }

    for (const item of items) {
      const { error: stockError } = await supabase.rpc("deduct_stock", {
        p_variant_id: item.variantId,
        p_quantity: item.quantity,
      });
      if (stockError) {
        await supabase
          .from("orders")
          .update({ status: "cancelled" })
          .eq("id", order.id);
        setError(
          `"${item.name}" (${item.size}, ${item.color}) এর স্টক শেষ হয়ে গেছে।`,
        );
        setLoading(false);
        return;
      }
    }

    setOrderId(order.id);
    clearCart();
    setSuccess(true);
    setLoading(false);
    window.open(
      `https://wa.me/${whatsappNumber}?text=${generateWhatsAppMessage(order.id)}`,
      "_blank",
    );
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
    <div className="min-h-screen bg-white">
      {/* ── HEADER ──────────────────────────────────────────────── */}
      <header className="w-full border-b border-zinc-100">
        <div className="max-w-5xl xl:max-w-6xl mx-auto px-5 sm:px-8 xl:px-12 py-5 sm:py-6 flex items-center justify-between">
          <BackLink />
          {/* Step indicators */}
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
        {/*
          Two-column layout on lg+:
          - Left: form sections take remaining space
          - Right: order summary, fixed width 360px
        */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px] gap-0 lg:gap-14 items-start">
          {/* ── LEFT: Form sections ─────────────────────────────── */}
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

          {/* ── RIGHT: Order summary ─────────────────────────────── */}
          <OrderSummary
            items={items}
            totalPrice={totalPrice()}
            shipping={shipping}
            total={total}
            error={error}
            loading={loading}
            onPlaceOrder={handlePlaceOrder}
            selectedDistrict={selectedAddressData?.district ?? ""}
          />
        </div>
      </main>
    </div>
  );
}
