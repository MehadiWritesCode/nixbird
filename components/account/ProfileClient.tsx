"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { UserProfile, UserAddress } from "@/lib/queries/account";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { LocationState } from "@/hooks/useBangladeshLocation";
import { BackLink } from "../ui/BackLink";
import { compressImage } from "@/lib/utils/ImageCompress";

import { Toast } from "./Toast";
import { DeleteModal } from "./DeleteModal";
import { ProfileHero } from "./ProfileHero";
import { PersonalInfoForm } from "./PersonalInfoForm";
import { SavedAddresses } from "./SaveAddress";
import {
  EMPTY_ADDRESS,
  EMPTY_LOCATION,
  type ToastType,
  type AddressFormState,
  type AddressErrors,
} from "./types";

type Props = {
  user: SupabaseUser;
  profile: UserProfile | null;
  addresses: UserAddress[];
};

export default function ProfileClient({ user, profile, addresses }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile state
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  // Optimistic avatar URL — updates instantly after upload without a page reload
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? null);

  // Address state — kept in local state to avoid router.refresh() on every mutation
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

  // Toast state
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const showToast = (message: string, type: ToastType = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Handlers

  const handleSaveProfile = async () => {
    setSaving(true);
    setSaveError(null);

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim(),
        phone: phone.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    setSaving(false);

    if (error) {
      setSaveError("Failed to save profile. Please try again.");
      showToast("Failed to save profile. Please try again.", "error");
      return;
    }

    setSaved(true);
    setSaveError(null);
    showToast("Profile updated successfully");
    setTimeout(() => setSaved(false), 2500);
  };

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
    const path = `avatars/${user.id}.webp`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, compressed, { upsert: true, contentType: "image/webp" });

    if (uploadError) {
      showToast("Failed to upload image. Please try again.", "error");
      setAvatarUploading(false);
      return;
    }

    const { data } = supabase.storage.from("avatars").getPublicUrl(path);

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url: data.publicUrl })
      .eq("id", user.id);

    setAvatarUploading(false);

    if (updateError) {
      showToast("Failed to save avatar. Please try again.", "error");
      return;
    }

    // Append timestamp to bust the CDN cache for the same storage path
    setAvatarUrl(`${data.publicUrl}?t=${Date.now()}`);
    showToast("Avatar updated");
  };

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

    const { data, error } = await supabase
      .from("addresses")
      .insert({
        ...addressForm,
        full_name: addressForm.full_name.trim(),
        phone: addressForm.phone.trim(),
        address_line: addressForm.address_line.trim(),
        division: locationForm.division,
        district: locationForm.district,
        upazila: locationForm.upazila,
        union_name: locationForm.union_name,
        user_id: user.id,
      })
      .select() // Return the newly inserted row so we can update local state
      .single();

    setAddressLoading(false);

    if (error) {
      showToast("Failed to save address. Please try again.", "error");
      return;
    }

    setLocalAddresses((prev) => [...prev, data as UserAddress]);
    setShowAddAddress(false);
    setAddressForm(EMPTY_ADDRESS);
    setLocationForm(EMPTY_LOCATION);
    setAddressErrors({});
    showToast("Address saved");
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    setDeletingId(deleteTargetId);
    setDeleteTargetId(null);

    const { error } = await supabase
      .from("addresses")
      .delete()
      .eq("id", deleteTargetId);

    setDeletingId(null);

    if (error) {
      showToast("Failed to remove address. Please try again.", "error");
      return;
    }

    setLocalAddresses((prev) => prev.filter((a) => a.id !== deleteTargetId));
    showToast("Address removed");
  };

  const handleSetDefault = async (id: string) => {
    const { error } = await supabase
      .from("addresses")
      .update({ is_default: true })
      .eq("id", id);

    if (error) {
      showToast("Failed to update default address.", "error");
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

  // Render

  return (
    <div className="min-h-screen bg-stone-50">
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

      <div className="bg-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 flex items-center justify-between h-12">
          <BackLink />
          <button
            onClick={handleSignOut}
            className="border py-2 px-3 bg-black group flex items-center gap-2 text-[10px] tracking-[0.12em] uppercase text-white hover:text-red-400 transition-colors"
          >
            <LogOut
              className="w-3 h-3 group-hover:translate-x-0.5 transition-transform"
              strokeWidth={1.5}
            />
            Sign Out
          </button>
        </div>
      </div>

      <ProfileHero
        user={user}
        profile={profile}
        avatarUrl={avatarUrl}
        addresses={localAddresses}
        avatarUploading={avatarUploading}
        onAvatarClick={() => fileInputRef.current?.click()}
      />

      <div className="max-w-5xl mx-auto py-6 lg:py-8 space-y-2">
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

        <SavedAddresses
          addresses={localAddresses}
          showAddForm={showAddAddress}
          addressForm={addressForm}
          locationForm={locationForm}
          addressErrors={addressErrors}
          addressLoading={addressLoading}
          deletingId={deletingId}
          onShowForm={() => setShowAddAddress(true)}
          onFormChange={(patch) => setAddressForm((p) => ({ ...p, ...patch }))}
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
    </div>
  );
}
