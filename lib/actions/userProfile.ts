"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants/routes";
import { requireUser } from "@/lib/utils/userAuth";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };

// ─── Helpers ──────────────────────────────────────────────────────────────────

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUUID(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

// ─── Profile ──────────────────────────────────────────────────────────────────

const FULL_NAME_RE = /^.{2,80}$/;
const BD_PHONE_RE = /^(?:\+?88)?01[3-9]\d{8}$/;

export async function saveProfileAction(
  fullName: string,
  phone: string,
): Promise<ActionResult> {
  const auth = await requireUser();
  if (!auth.authorized) return { ok: false, error: "Unauthorized" };

  if (!FULL_NAME_RE.test(fullName.trim()))
    return { ok: false, error: "Invalid full name." };
  if (!BD_PHONE_RE.test(phone.trim()))
    return { ok: false, error: "Invalid phone number." };

  const supabase = await createClient();

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName.trim(),
      phone: phone.trim(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", auth.user.id);

  if (error) return { ok: false, error: "Failed to save profile." };

  revalidatePath(ROUTES.profile);
  return { ok: true, data: undefined };
}

// ─── Avatar ───────────────────────────────────────────────────────────────────

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadAvatarAction(
  formData: FormData,
): Promise<ActionResult<{ publicUrl: string }>> {
  const auth = await requireUser();
  if (!auth.authorized) return { ok: false, error: "Unauthorized" };

  const file = formData.get("avatar");
  if (!(file instanceof File)) return { ok: false, error: "No file provided." };
  if (!ALLOWED_MIME.has(file.type))
    return { ok: false, error: "Unsupported file type." };
  if (file.size > MAX_BYTES)
    return { ok: false, error: "Image must be under 5 MB." };

  const supabase = await createClient();
  const bytes = await file.arrayBuffer();

  // Path derived from server-verified user.id — never from client input
  const path = `avatars/${auth.user.id}.webp`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(path, bytes, { upsert: true, contentType: "image/webp" });

  if (uploadError) return { ok: false, error: "Upload failed." };

  const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: urlData.publicUrl })
    .eq("id", auth.user.id);

  if (updateError) return { ok: false, error: "Failed to save avatar URL." };

  revalidatePath(ROUTES.profile);
  return { ok: true, data: { publicUrl: urlData.publicUrl } };
}

// ─── Addresses ────────────────────────────────────────────────────────────────

const ADDRESS_PHONE_RE = /^01[3-9]\d{8}$/;
const ALLOWED_LABELS = new Set(["home", "office", "other"]);

function validateAddressPayload(payload: {
  full_name: string;
  phone: string;
  address_line: string;
  label: string;
}): string | null {
  if (!payload.full_name.trim() || payload.full_name.trim().length < 2)
    return "Recipient name must be at least 2 characters.";
  if (!ADDRESS_PHONE_RE.test(payload.phone.trim()))
    return "Enter a valid BD phone number (01XXXXXXXXX).";
  if (!payload.address_line.trim() || payload.address_line.trim().length < 5)
    return "Please enter a more detailed address.";
  // ── label whitelist — prevents arbitrary strings being stored ──
  if (!ALLOWED_LABELS.has(payload.label)) return "Invalid address label.";
  return null;
}

export async function addAddressAction(payload: {
  full_name: string;
  phone: string;
  address_line: string;
  division: string;
  district: string;
  upazila: string;
  union_name: string;
  label: string;
  is_default: boolean;
}): Promise<ActionResult<{ id: string }>> {
  const auth = await requireUser();
  if (!auth.authorized) return { ok: false, error: "Unauthorized" };

  const validationError = validateAddressPayload(payload);
  if (validationError) return { ok: false, error: validationError };

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("addresses")
    .insert({
      full_name: payload.full_name.trim(),
      phone: payload.phone.trim(),
      address_line: payload.address_line.trim(),
      division: payload.division,
      district: payload.district,
      upazila: payload.upazila,
      union_name: payload.union_name,
      label: payload.label,
      is_default: payload.is_default,
      user_id: auth.user.id, // Always from server auth — never from client
    })
    .select("id")
    .single();

  if (error || !data) return { ok: false, error: "Failed to save address." };

  revalidatePath(ROUTES.profile);
  return { ok: true, data: { id: data.id } };
}

export async function deleteAddressAction(
  addressId: string,
): Promise<ActionResult> {
  // ── UUID format check — rejects garbage before hitting the DB ──
  if (!isValidUUID(addressId)) return { ok: false, error: "Invalid address." };

  const auth = await requireUser();
  if (!auth.authorized) return { ok: false, error: "Unauthorized" };

  const supabase = await createClient();

  // Scoped to both id AND user_id — prevents deleting another user's address
  const { error } = await supabase
    .from("addresses")
    .delete()
    .eq("id", addressId)
    .eq("user_id", auth.user.id);

  if (error) return { ok: false, error: "Failed to remove address." };

  revalidatePath(ROUTES.profile);
  return { ok: true, data: undefined };
}

export async function setDefaultAddressAction(
  addressId: string,
): Promise<ActionResult> {
  // ── UUID format check ──
  if (!isValidUUID(addressId)) return { ok: false, error: "Invalid address." };

  const auth = await requireUser();
  if (!auth.authorized) return { ok: false, error: "Unauthorized" };

  const supabase = await createClient();

  // Ownership check — confirm this address belongs to the current user
  const { data: existing, error: fetchError } = await supabase
    .from("addresses")
    .select("id")
    .eq("id", addressId)
    .eq("user_id", auth.user.id)
    .single();

  if (fetchError || !existing)
    return { ok: false, error: "Address not found." };

  // ── Reset ALL existing defaults first, then set the new one ──
  // Prevents multiple addresses having is_default: true simultaneously
  const { error: resetError } = await supabase
    .from("addresses")
    .update({ is_default: false })
    .eq("user_id", auth.user.id);

  if (resetError)
    return { ok: false, error: "Failed to update default address." };

  const { error } = await supabase
    .from("addresses")
    .update({ is_default: true })
    .eq("id", addressId)
    .eq("user_id", auth.user.id);

  if (error) return { ok: false, error: "Failed to update default address." };

  revalidatePath(ROUTES.profile);
  return { ok: true, data: undefined };
}
