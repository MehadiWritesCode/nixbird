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

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { UserProfile, UserAddress, UserOrder } from "@/lib/queries/account";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { LocationState } from "@/hooks/useBangladeshLocation";
import { BackLink } from "../../ui/shared/BackLink";
import { compressImage } from "@/lib/utils/image/ImageCompress";
import { Toast } from "../ui/Toast";
import { DeleteModal } from "../ui/DeleteModal";
import { ProfileHero, type Tab } from "./ProfileHero";
import { PersonalInfoForm } from "./PersonalInfoForm";
import { SavedAddresses } from "../address/SaveAddress";
import {
  EMPTY_ADDRESS,
  EMPTY_LOCATION,
  type ToastType,
  type AddressFormState,
  type AddressErrors,
} from "../types/types";
import {
  saveProfileAction,
  uploadAvatarAction,
  addAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
} from "@/lib/actions/userActions/userProfile";
import MyCouponsSection from "../coupon/Coupons";
import OrdersClient from "../userOrders/OrdersClient";
import { botError, botSuccess } from "../../ui/shared/FloatingContact";

type Props = {
  user: SupabaseUser;
  profile: UserProfile | null;
  addresses: UserAddress[];
  orders: UserOrder[];
};

export default function ProfileClient({
  user,
  profile,
  addresses,
  orders,
}: Props) {
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<Tab>("profile");

  // ─── Profile state ──────────────────────────────────────────────────────────
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? null);

  // ─── Address state ──────────────────────────────────────────────────────────
  const [localAddresses, setLocalAddresses] =
    useState<UserAddress[]>(addresses);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addressForm, setAddressForm] =
    useState<AddressFormState>(EMPTY_ADDRESS);
  const [locationForm, setLocationForm] =
    useState<LocationState>(EMPTY_LOCATION);
  const [addressErrors, setAddressErrors] = useState<AddressErrors>({});
  const [addressLoading, setAddressLoading] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // ─── Toast ──────────────────────────────────────────────────────────────────
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const showToast = (message: string, type: ToastType = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ─── Address scroll ──────────────────────────────────────────────────────────
  const handleAddressClick = () => {
    setActiveTab("profile");
    setTimeout(() => {
      addressRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  };

  // ─── Profile save ────────────────────────────────────────────────────────────
  const handleSaveProfile = async () => {
    setSaving(true);
    setSaveError(null);
    const result = await saveProfileAction(fullName, phone);
    setSaving(false);
    if (!result.ok) {
      setSaveError(result.error);
      showToast(result.error, "error");
      botError();
      return;
    }
    setSaved(true);
    showToast("Profile updated successfully");
    botSuccess();
    setTimeout(() => setSaved(false), 2500);
  };

  // ─── Avatar ──────────────────────────────────────────────────────────────────
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast("Image must be under 5 MB.", "error");
      return;
    }
    if (!file.type.startsWith("image/")) {
      showToast("Please upload a valid image file.", "error");
      return;
    }
    setAvatarUploading(true);
    const compressed = await compressImage(file, 400, 0.85);
    const formData = new FormData();
    formData.append(
      "avatar",
      new File([compressed], "avatar.webp", { type: "image/webp" }),
    );
    const result = await uploadAvatarAction(formData);
    setAvatarUploading(false);
    if (!result.ok) {
      showToast(result.error, "error");
      return;
    }
    setAvatarUrl(`${result.data.publicUrl}?t=${Date.now()}`);
    showToast("Avatar updated");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ─── Address handlers ────────────────────────────────────────────────────────
  const validateAddress = (): boolean => {
    const errors: AddressErrors = {};
    if (!addressForm.full_name.trim()) errors.full_name = "Required";
    if (!addressForm.phone.trim()) errors.phone = "Required";
    else if (!/^01[3-9]\d{8}$/.test(addressForm.phone.trim()))
      errors.phone = "Enter a valid BD number";
    if (!addressForm.address_line.trim()) errors.address_line = "Required";
    setAddressErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddAddress = async () => {
    if (!validateAddress()) return;
    setAddressLoading(true);
    const result = await addAddressAction({
      ...addressForm,
      division: locationForm.division,
      district: locationForm.district,
      upazila: locationForm.upazila,
      union_name: locationForm.union_name,
    });
    setAddressLoading(false);
    if (!result.ok) {
      showToast(result.error, "error");
      botError();
      return;
    }
    const newAddress: UserAddress = {
      id: result.data.id,
      user_id: user.id,
      ...addressForm,
      division: locationForm.division,
      district: locationForm.district,
      upazila: locationForm.upazila,
      union_name: locationForm.union_name,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setLocalAddresses((prev) => [...prev, newAddress]);
    setShowAddAddress(false);
    setAddressForm(EMPTY_ADDRESS);
    setLocationForm(EMPTY_LOCATION);
    setAddressErrors({});
    showToast("Address saved");
    botSuccess();
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    const targetId = deleteTargetId;
    setDeletingId(targetId);
    setDeleteTargetId(null);
    const result = await deleteAddressAction(targetId);
    setDeletingId(null);
    if (!result.ok) {
      showToast(result.error, "error");
      botError();
      return;
    }
    setLocalAddresses((prev) => prev.filter((a) => a.id !== targetId));
    showToast("Address removed");
    botSuccess();
  };

  const handleSetDefault = async (id: string) => {
    const result = await setDefaultAddressAction(id);
    if (!result.ok) {
      showToast(result.error, "error");
      return;
    }
    setLocalAddresses((prev) =>
      prev.map((a) => ({ ...a, is_default: a.id === id })),
    );
  };

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      showToast("Sign out failed. Please try again.", "error");
      botError();
      return;
    }
    router.push("/");
  };

  const resetAddressForm = () => {
    setShowAddAddress(false);
    setAddressErrors({});
    setAddressForm(EMPTY_ADDRESS);
    setLocationForm(EMPTY_LOCATION);
  };

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-white">
      {toast && <Toast message={toast.message} type={toast.type} />}
      {deleteTargetId && (
        <DeleteModal
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTargetId(null)}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAvatarChange}
      />

      {/* ── Top nav ── */}
      <div className="bg-white sticky top-0 z-10 border-b border-stone-100">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 flex items-center justify-between h-14">
          <BackLink />
          <button
            onClick={handleSignOut}
            className="group flex items-center gap-2 text-[10px] tracking-[0.16em] uppercase  bg-black px-3 py-2 text-white hover:text-red-500 active:text-red-500 transition-colors"
          >
            <LogOut
              className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
              strokeWidth={1.5}
            />
            Sign Out
          </button>
        </div>
      </div>

      {/* ── Hero + tabs ── */}
      <ProfileHero
        user={user}
        profile={profile}
        avatarUrl={avatarUrl}
        addresses={localAddresses}
        orders={orders}
        avatarUploading={avatarUploading}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAvatarClick={() => fileInputRef.current?.click()}
        onAddressClick={handleAddressClick}
      />

      {/* ── Content ── */}
      <div className="max-w-5xl mx-auto py-8 lg:py-12 space-y-3">
        {activeTab === "profile" && (
          <>
            <PersonalInfoForm
              user={user}
              fullName={fullName}
              phone={phone}
              saving={saving}
              saved={saved}
              saveError={saveError}
              onFullNameChange={setFullName}
              onPhoneChange={setPhone}
              onSave={handleSaveProfile}
            />
            <div ref={addressRef}>
              <SavedAddresses
                addresses={localAddresses}
                showAddForm={showAddAddress}
                addressForm={addressForm}
                locationForm={locationForm}
                addressErrors={addressErrors}
                addressLoading={addressLoading}
                deletingId={deletingId}
                onShowForm={() => setShowAddAddress(true)}
                onFormChange={(patch) =>
                  setAddressForm((p) => ({ ...p, ...patch }))
                }
                onLocationChange={setLocationForm}
                onErrorClear={(field) =>
                  setAddressErrors((p) => ({ ...p, [field]: undefined }))
                }
                onSave={handleAddAddress}
                onCancel={resetAddressForm}
                onSetDefault={handleSetDefault}
                onDeleteTarget={setDeleteTargetId}
              />
            </div>
          </>
        )}

        {activeTab === "orders" && <OrdersClient orders={orders} />}

        {activeTab === "coupons" && <MyCouponsSection />}
      </div>
    </div>
  );
}
