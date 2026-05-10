"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin, Plus, Loader2, CheckCircle,
  MessageCircle, Banknote, ArrowRight,
  Shield, RotateCcw, Truck, X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/store/cartStore";
import { UserAddress } from "@/lib/queries/account";
import { ROUTES } from "@/constants/routes";
import LocationSelector from "@/components/ui/LocationSelector";
import type { LocationState } from "@/hooks/useBangladeshLocation";
import { BackLink } from "@/components/ui/BackLink";

type PaymentMethod = "cod" | "bkash";
type Props = { addresses: UserAddress[]; userId: string };

const EMPTY_LOCATION: LocationState = {
  divisionId: "", division: "",
  districtId: "", district: "",
  upazilaId:  "", upazila: "",
  unionId:    "", union_name: "",
};

export default function CheckoutPage({ addresses, userId }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const { items, totalPrice, clearCart } = useCartStore();

  const [selectedAddress, setSelectedAddress] = useState<string>(
    addresses.find((a) => a.is_default)?.id ?? addresses[0]?.id ?? "",
  );
  const [paymentMethod, setPaymentMethod]   = useState<PaymentMethod>("cod");
  const [bkashTrxId,    setBkashTrxId]      = useState("");
  const [notes,         setNotes]           = useState("");
  const [loading,       setLoading]         = useState(false);
  const [error,         setError]           = useState("");
  const [success,       setSuccess]         = useState(false);
  const [orderId,       setOrderId]         = useState("");

  const [showAddAddress,  setShowAddAddress]  = useState(false);
  const [addressLoading,  setAddressLoading]  = useState(false);
  const [newLocation,     setNewLocation]     = useState<LocationState>(EMPTY_LOCATION);
  const [newAddressForm,  setNewAddressForm]  = useState({
    full_name: "", phone: "", label: "home" as const, address_line: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showAddAddress && formRef.current) {
      setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }
  }, [showAddAddress]);

  const shipping = totalPrice() >= 2000 ? 0 : 120;
  const total    = totalPrice() + shipping;
  const selectedAddressData = addresses.find((a) => a.id === selectedAddress);

  const validateNewAddress = () => {
    const errs: Record<string, string> = {};
    if (!newAddressForm.full_name.trim())   errs.full_name    = "Required";
    if (!newAddressForm.phone.trim())       errs.phone        = "Required";
    else if (!/^01[3-9]\d{8}$/.test(newAddressForm.phone.trim())) errs.phone = "Enter valid BD number";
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
        ...newAddressForm,
        full_name:    newAddressForm.full_name.trim(),
        phone:        newAddressForm.phone.trim(),
        address_line: newAddressForm.address_line.trim(),
        division:     newLocation.division,
        district:     newLocation.district,
        upazila:      newLocation.upazila,
        union_name:   newLocation.union_name,
        user_id:      userId,
      })
      .select()
      .single();
    if (data) {
      setSelectedAddress(data.id);
      setShowAddAddress(false);
      setNewAddressForm({ full_name: "", phone: "", label: "home", address_line: "" });
      setNewLocation(EMPTY_LOCATION);
      setFormErrors({});
      router.refresh();
    }
    setAddressLoading(false);
  };

  const generateWhatsAppMessage = (oId: string) => {
    const itemsText = items
      .map((i) => `• ${i.name} (${i.size}) x${i.quantity} = ৳${(i.price * i.quantity).toLocaleString()}`)
      .join("\n");
    const addr = selectedAddressData;
    const addressText = addr
      ? `${addr.full_name}, ${addr.phone}\n${addr.address_line}, ${[addr.upazila, addr.district, addr.division].filter(Boolean).join(", ")}`
      : "No address";
    const paymentText =
      paymentMethod === "bkash" ? `bKash TRX ID: ${bkashTrxId}` : "Cash on Delivery";
    const msg = `🛍️ *New Order — Nixbird*\n\nOrder ID: #${oId.slice(0, 8).toUpperCase()}\n\n*Items:*\n${itemsText}\n\nSubtotal: ৳${totalPrice().toLocaleString()}\nShipping: ৳${shipping}\n*Total: ৳${total.toLocaleString()}*\n\n*Delivery Address:*\n${addressText}\n\n*Payment:* ${paymentText}${notes ? `\n\n*Notes:* ${notes}` : ""}`;
    return encodeURIComponent(msg);
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress)                              { setError("Please select a delivery address"); return; }
    if (paymentMethod === "bkash" && !bkashTrxId.trim()) { setError("Please enter your bKash Transaction ID"); return; }
    if (items.length === 0)                            { setError("Your cart is empty"); return; }
    setLoading(true);
    setError("");

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({ user_id: userId, address_id: selectedAddress, status: "pending", total_price: total, notes: notes.trim() || null })
      .select()
      .single();

    if (orderError || !order) { setError("Failed to place order. Please try again."); setLoading(false); return; }

    const { error: itemsError } = await supabase.from("order_items").insert(
      items.map((item) => ({
        order_id: order.id, product_id: item.id, product_name: item.name,
        product_image: item.image, size: item.size, quantity: item.quantity, price: item.price,
      })),
    );

    if (itemsError) { setError("Failed to save order items."); setLoading(false); return; }

    setOrderId(order.id);
    clearCart();
    setSuccess(true);
    setLoading(false);
    const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
    window.open(`https://wa.me/${whatsappNumber}?text=${generateWhatsAppMessage(order.id)}`, "_blank");
  };

  /* ── Success Screen ── */
  if (success) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <div className="px-4 sm:px-8 pt-6">
          <BackLink />
        </div>
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="max-w-sm w-full text-center py-16">
            <div className="relative w-14 h-14 mx-auto mb-8">
              <div className="w-14 h-14 border border-stone-200 rounded-full flex items-center justify-center bg-stone-50">
                <CheckCircle className="w-5 h-5 text-[#c4a882]" strokeWidth={1.5} />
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
              WhatsApp has opened to confirm your order. Please send the message to complete.
            </p>

            <div className="w-px h-8 bg-stone-100 mx-auto mb-8" />

            <button
              onClick={() => {
                const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
                window.open(`https://wa.me/${whatsappNumber}?text=${generateWhatsAppMessage(orderId)}`, "_blank");
              }}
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
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-150" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ── Checkout Form ── */
  return (
    // Mobile: pure white, no background. Desktop: stone-50 with container.
    <div className="bg-white sm:bg-stone-50 min-h-screen">
      <div className="max-w-5xl mx-auto sm:px-6 lg:px-8 sm:py-10 pb-24">

        {/* Back + Header — mobile: padded inside, desktop: normal */}
        <div className="px-5 pt-6 pb-0 sm:px-0 sm:pt-0 mb-6 sm:mb-8">
          <BackLink />
        </div>

        <div className="px-5 sm:px-0 mb-0 sm:mb-8 pb-5 sm:border-b border-stone-200">
          <p className="text-[10px] tracking-[0.22em] uppercase text-stone-400 mb-1.5 font-medium">
            Nixbird — SS &apos;26
          </p>
          <h1
            className="text-[28px] sm:text-[34px] font-light text-stone-800 leading-none tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Checkout
          </h1>
        </div>

        {/* Mobile: thin divider below header */}
        <div className="block sm:hidden h-px bg-stone-100 mx-5 mb-0" />

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-0 sm:gap-5 lg:gap-8 items-start">

          {/* ── Left Column ── */}
          <div className="flex flex-col">

            {/* ── Delivery Address ── */}
            {/* Mobile: no border, no rounded, full-bleed. Desktop: card. */}
            <div className="bg-white sm:border sm:border-stone-200 sm:mb-4">
              <div className="flex items-center justify-between px-5 sm:px-6 py-5 sm:py-4 border-b border-stone-100">
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-stone-500" strokeWidth={1.5} />
                  <span className="text-[11px] tracking-[0.18em] uppercase text-stone-700 font-semibold">
                    Delivery Address
                  </span>
                </div>
                {!showAddAddress && (
                  <button
                    onClick={() => setShowAddAddress(true)}
                    className="flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase text-stone-400 hover:text-stone-800 transition-colors group"
                  >
                    <Plus className="w-3 h-3 group-hover:rotate-90 transition-transform duration-200" strokeWidth={1.5} />
                    Add New
                  </button>
                )}
              </div>

              {/* Saved addresses */}
              {addresses.length > 0 && (
                <div className="divide-y divide-stone-100">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex items-start gap-3.5 px-5 sm:px-6 py-5 sm:py-4 cursor-pointer transition-colors duration-150 ${
                        selectedAddress === addr.id ? "bg-stone-50" : "active:bg-stone-50/70 hover:bg-stone-50/70"
                      }`}
                    >
                      <div className="mt-1 shrink-0">
                        <input
                          type="radio"
                          name="address"
                          value={addr.id}
                          checked={selectedAddress === addr.id}
                          onChange={() => setSelectedAddress(addr.id)}
                          className="sr-only"
                        />
                        <div
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all duration-150 ${
                            selectedAddress === addr.id ? "border-stone-800" : "border-stone-300"
                          }`}
                        >
                          {selectedAddress === addr.id && (
                            <div className="w-1.5 h-1.5 rounded-full bg-stone-800" />
                          )}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-[14px] sm:text-[13px] font-medium text-stone-800 tracking-wide">
                            {addr.full_name}
                          </span>
                          <span className="text-[9px] tracking-[0.1em] uppercase text-stone-500 border border-stone-200 px-1.5 py-0.5">
                            {addr.label}
                          </span>
                          {addr.is_default && (
                            <span className="text-[9px] tracking-[0.1em] uppercase text-[#c4a882] border border-[#e8d5bb] px-1.5 py-0.5">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] sm:text-[12px] text-stone-500 tracking-wide">{addr.phone}</p>
                        <p className="text-[13px] sm:text-[12px] text-stone-500 tracking-wide leading-relaxed mt-0.5">
                          {addr.address_line}
                          {[addr.upazila, addr.district, addr.division].filter(Boolean).length > 0 && (
                            <>, {[addr.upazila, addr.district, addr.division].filter(Boolean).join(", ")}</>
                          )}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {addresses.length === 0 && !showAddAddress && (
                <div className="px-5 sm:px-6 py-10 sm:py-8 text-center">
                  <MapPin className="w-6 h-6 text-stone-200 mx-auto mb-3" strokeWidth={1} />
                  <p className="text-[13px] text-stone-400 tracking-wide">No saved addresses yet</p>
                  <button
                    onClick={() => setShowAddAddress(true)}
                    className="mt-3 text-[10px] tracking-[0.14em] uppercase text-stone-600 hover:text-stone-900 border-b border-stone-300 hover:border-stone-700 transition-colors pb-0.5"
                  >
                    Add your first address
                  </button>
                </div>
              )}

              {/* New address form */}
              {showAddAddress && (
                <div ref={formRef}>
                  <div className="border-t-2 border-stone-900 mx-5 sm:mx-6" />
                  <div className="px-5 sm:px-6 pt-5 pb-1 flex items-center justify-between">
                    <p className="text-[11px] tracking-[0.18em] uppercase text-stone-800 font-semibold flex items-center gap-2">
                      <Plus className="w-3 h-3" strokeWidth={2.5} />
                      New Address
                    </p>
                    <button
                      onClick={() => { setShowAddAddress(false); setFormErrors({}); }}
                      className="text-stone-400 hover:text-stone-700 transition-colors"
                    >
                      <X className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="px-5 sm:px-6 pb-8 sm:pb-6 pt-4">
                    {/* Name + Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                      <FieldInput
                        label="Full Name *"
                        placeholder="Recipient name"
                        value={newAddressForm.full_name}
                        onChange={(v) => setNewAddressForm((p) => ({ ...p, full_name: v }))}
                        error={formErrors.full_name}
                        onFocus={() => setFormErrors((p) => ({ ...p, full_name: "" }))}
                      />
                      <FieldInput
                        label="Phone *"
                        placeholder="01XXXXXXXXX"
                        value={newAddressForm.phone}
                        onChange={(v) => setNewAddressForm((p) => ({ ...p, phone: v }))}
                        error={formErrors.phone}
                        onFocus={() => setFormErrors((p) => ({ ...p, phone: "" }))}
                      />
                    </div>

                    {/* Label */}
                    <div className="pb-5">
                      <label className={fieldLabelClass}>Label</label>
                      <select
                        value={newAddressForm.label}
                        onChange={(e) => setNewAddressForm((p) => ({ ...p, label: e.target.value as "home" }))}
                        className={fieldInputClass()}
                      >
                        <option value="home">Home</option>
                        <option value="office">Office</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    {/* Location selector */}
                    <LocationSelector
                      onChange={setNewLocation}
                      addressLineLabel="House / Road / Area *"
                      addressLineValue={newAddressForm.address_line}
                      onAddressLineChange={(v) => {
                        setNewAddressForm((p) => ({ ...p, address_line: v }));
                        setFormErrors((p) => ({ ...p, address_line: "" }));
                      }}
                      addressLineError={formErrors.address_line}
                      addressLinePlaceholder="House no, Road, Block..."
                    />

                    <div className="flex gap-3 pt-1">
                      <button
                        onClick={handleAddAddress}
                        disabled={addressLoading}
                        className="flex-1 bg-stone-900 hover:bg-black active:scale-[0.99] text-white text-[10px] tracking-[0.18em] uppercase py-4 transition-all duration-150 disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {addressLoading
                          ? <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
                          : "Save Address"}
                      </button>
                      <button
                        onClick={() => { setShowAddAddress(false); setFormErrors({}); }}
                        className="px-5 border border-stone-200 text-[10px] tracking-[0.12em] uppercase text-stone-500 hover:text-stone-800 hover:border-stone-400 transition-all duration-150"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile section divider */}
            <div className="block sm:hidden h-2 bg-stone-50" />

            {/* ── Payment Method ── */}
            <div className="bg-white sm:border sm:border-stone-200 sm:mb-4">
              <div className="flex items-center gap-2.5 px-5 sm:px-6 py-5 sm:py-4 border-b border-stone-100">
                <Banknote className="w-3.5 h-3.5 text-stone-500" strokeWidth={1.5} />
                <span className="text-[11px] tracking-[0.18em] uppercase text-stone-700 font-semibold">
                  Payment Method
                </span>
              </div>

              <div className="divide-y divide-stone-100">
                <PaymentOption
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  name="Cash on Delivery"
                  description="Pay when you receive your order"
                  value="cod"
                />
                <PaymentOption
                  checked={paymentMethod === "bkash"}
                  onChange={() => setPaymentMethod("bkash")}
                  name="bKash"
                  description={`Send to: ${process.env.NEXT_PUBLIC_BKASH_NUMBER ?? ""}`}
                  value="bkash"
                  extra={
                    paymentMethod === "bkash" && (
                      <div className="mt-4">
                        <FieldInput
                          label="Transaction ID (TRX) *"
                          placeholder="e.g. 8N6XXXXXXX"
                          value={bkashTrxId}
                          onChange={setBkashTrxId}
                        />
                      </div>
                    )
                  }
                />
              </div>
            </div>

            {/* Mobile section divider */}
            <div className="block sm:hidden h-2 bg-stone-50" />

            {/* ── Notes ── */}
            <div className="bg-white sm:border sm:border-stone-200">
              <div className="flex items-center gap-2 px-5 sm:px-6 py-5 sm:py-4 border-b border-stone-100">
                <span className="text-[11px] tracking-[0.18em] uppercase text-stone-700 font-semibold">
                  Order Notes
                </span>
                <span className="text-[10px] text-stone-400 uppercase tracking-wide">— Optional</span>
              </div>
              <div className="px-5 sm:px-6 py-5">
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special instructions..."
                  rows={3}
                  className="w-full border-b border-stone-200 pt-1 pb-2.5 text-[14px] sm:text-[13px] text-stone-700 outline-none focus:border-stone-700 bg-transparent resize-none transition-colors placeholder:text-stone-300 tracking-wide leading-relaxed"
                />
              </div>
            </div>
          </div>

          {/* Mobile section divider before order summary */}
          <div className="block lg:hidden h-2 bg-stone-50" />

          {/* ── Right Column — Summary ── */}
          <div className="lg:sticky lg:top-6 space-y-0 sm:space-y-3">
            <div className="bg-white sm:border sm:border-stone-200">
              <div className="px-5 sm:px-6 py-5 border-b border-stone-100">
                <p className="text-[10px] tracking-[0.22em] uppercase text-stone-400 mb-1 font-medium">
                  Your Selection
                </p>
                <h2
                  className="text-[24px] font-light text-stone-800 leading-tight tracking-wide"
                  style={{ fontFamily: "var(--font-cormorant)" }}
                >
                  {items.length} {items.length === 1 ? "Item" : "Items"}
                </h2>
              </div>

              {/* Items list */}
              <div className="px-5 sm:px-6 py-4 divide-y divide-stone-100">
                {items.map((item) => (
                  <div key={`${item.id}-${item.size}`} className="flex gap-3 py-4 sm:py-3 first:pt-0 last:pb-0">
                    <div className="relative w-12 h-16 sm:w-11 sm:h-14 bg-stone-100 shrink-0 overflow-hidden border border-stone-100">
                      {item.image ? (
                        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="48px" />
                      ) : (
                        <div className="w-full h-full bg-stone-100" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <p className="text-[13px] font-medium text-stone-700 tracking-wide leading-snug line-clamp-1">
                        {item.name}
                      </p>
                      <p className="text-[12px] text-stone-400 mt-0.5 tracking-wide">
                        {item.size} · ×{item.quantity}
                      </p>
                      <p className="text-[14px] sm:text-[13px] text-stone-700 mt-1 font-medium tabular-nums">
                        ৳{(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="px-5 sm:px-6 py-4 space-y-3 border-t border-stone-100">
                <div className="flex justify-between items-center">
                  <span className="text-[13px] sm:text-[12px] text-stone-500 tracking-wide">Subtotal</span>
                  <span className="text-[14px] sm:text-[13px] text-stone-700 font-medium tabular-nums">
                    ৳{totalPrice().toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[13px] sm:text-[12px] text-stone-500 tracking-wide">Shipping</span>
                  {shipping === 0 ? (
                    <span className="text-[13px] sm:text-[12px] font-semibold text-emerald-600">Free</span>
                  ) : (
                    <span className="text-[14px] sm:text-[13px] text-stone-700 font-medium tabular-nums">৳{shipping}</span>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center px-5 sm:px-6 py-5 sm:py-4 border-t border-stone-200">
                <span className="text-[11px] tracking-[0.14em] uppercase text-stone-700 font-semibold">Total</span>
                <span
                  className="text-[28px] sm:text-[24px] font-light text-stone-800 tabular-nums"
                  style={{ fontFamily: "var(--font-cormorant)" }}
                >
                  ৳{total.toLocaleString()}
                </span>
              </div>

              <div className="px-5 sm:px-6 pb-6 sm:pb-5">
                {error && (
                  <div className="border-l-2 border-red-400 bg-red-50 px-4 py-3 mb-4">
                    <p className="text-[12px] text-red-600 tracking-wide leading-relaxed">{error}</p>
                  </div>
                )}

                <button
                  onClick={handlePlaceOrder}
                  disabled={loading || items.length === 0}
                  className="w-full flex items-center justify-center bg-stone-900 hover:bg-black active:scale-[0.99] text-white text-[10px] tracking-[0.2em] uppercase py-4 sm:py-4 transition-all duration-150 disabled:opacity-40 mb-3"
                  style={{ minHeight: "52px" }}
                >
                  {loading
                    ? <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                    : "Place Order"}
                </button>

                {/* WhatsApp strip */}
                <div className="group flex items-center justify-center gap-2 p-3.5 bg-stone-50 hover:bg-[#f0faf3] active:bg-[#dcf5e4] active:scale-[0.98] transition-all duration-200 cursor-pointer">
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0 fill-stone-400 transition-colors duration-200 group-hover:fill-[#25D366]" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  <span className="text-[10px] text-stone-500 tracking-[0.14em] uppercase transition-colors duration-200 group-hover:text-[#1a9e4f]">
                    Order via WhatsApp
                  </span>
                </div>
              </div>
            </div>

            {/* Mobile section divider */}
            <div className="block sm:hidden h-2 bg-stone-50" />

            {/* Trust Signals */}
            <div className="bg-white sm:border sm:border-stone-100 px-5 sm:p-4 py-5 sm:py-4 space-y-4 sm:space-y-3">
              {[
                { icon: RotateCcw, text: "Free returns within 7 days" },
                { icon: Shield,    text: "Secure checkout" },
                { icon: Truck,     text: "Bangladesh wide delivery" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <Icon className="w-3.5 h-3.5 text-[#c4a882] shrink-0" strokeWidth={1.5} />
                  <span className="text-[13px] sm:text-[12px] text-stone-500 tracking-wide">{text}</span>
                </div>
              ))}
            </div>

            {/* Bottom safe area spacer on mobile */}
            <div className="block sm:hidden h-8" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Sub-components ── */

const fieldLabelClass = "block text-[10px] tracking-[0.16em] uppercase text-stone-500 mb-2 font-medium";

const fieldInputClass = (hasError?: boolean) =>
  `w-full bg-transparent border-b pb-2.5 py-1.5 text-[14px] sm:text-[13px] text-stone-800 outline-none transition-colors placeholder:text-stone-300 tracking-wide rounded-none ${
    hasError ? "border-red-400 focus:border-red-500" : "border-stone-200 focus:border-stone-800"
  }`;

function FieldInput({
  label, placeholder, value, onChange, error, onFocus, className = "",
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  onFocus?: () => void;
  className?: string;
}) {
  return (
    <div className={`pb-6 sm:pb-5 ${className}`}>
      <label className={fieldLabelClass}>{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        placeholder={placeholder}
        className={fieldInputClass(!!error)}
      />
      {error && <p className="text-[10px] text-red-500 mt-1.5 tracking-wide">{error}</p>}
    </div>
  );
}

function PaymentOption({
  checked, onChange, name, description, value, extra,
}: {
  checked: boolean;
  onChange: () => void;
  name: string;
  description: string;
  value: string;
  extra?: React.ReactNode;
}) {
  return (
    <label
      className={`flex items-start gap-3.5 px-5 sm:px-6 py-5 sm:py-4 cursor-pointer transition-colors duration-150 ${
        checked ? "bg-stone-50" : "active:bg-stone-50/70 hover:bg-stone-50/60"
      }`}
    >
      <div className="mt-0.5 shrink-0">
        <input type="radio" name="payment" value={value} checked={checked} onChange={onChange} className="sr-only" />
        <div
          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all duration-150 ${
            checked ? "border-stone-800" : "border-stone-300"
          }`}
        >
          {checked && <div className="w-1.5 h-1.5 rounded-full bg-stone-800" />}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[14px] sm:text-[13px] font-medium text-stone-800 tracking-wide">{name}</p>
        <p className="text-[13px] sm:text-[12px] text-stone-500 tracking-wide mt-0.5">{description}</p>
        {extra}
      </div>
    </label>
  );
}
