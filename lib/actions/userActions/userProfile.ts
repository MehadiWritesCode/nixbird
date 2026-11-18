"use server";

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

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants/routes";
import { requireUser } from "@/lib/validator/auth/userAuth";
import {
  validateAddressForServer,
  type AddressLabel,
} from "@/lib/validator/address";
import { validateProfileForServer } from "@/lib/validator/profile";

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

export async function saveProfileAction(
  fullName: string,
  phone: string,
): Promise<ActionResult> {
  const auth = await requireUser();
  if (!auth.authorized) return { ok: false, error: "Unauthorized" };

  const error = validateProfileForServer({ fullName, phone });
  if (error) return { ok: false, error };

  const supabase = await createClient();

  const { error: dbError } = await supabase
    .from("profiles")
    .update({
      full_name: fullName.trim(),
      phone: phone.trim(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", auth.user.id);

  if (dbError) return { ok: false, error: "Failed to save profile." };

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
const MAX_BYTES = 5 * 1024 * 1024;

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

  const error = validateAddressForServer({
    full_name: payload.full_name,
    phone: payload.phone,
    address_line: payload.address_line,
    label: payload.label,
  });
  if (error) return { ok: false, error };

  const supabase = await createClient();

  const { data, error: dbError } = await supabase
    .from("addresses")
    .insert({
      full_name: payload.full_name.trim(),
      phone: payload.phone.trim(),
      address_line: payload.address_line.trim(),
      division: payload.division,
      district: payload.district,
      upazila: payload.upazila,
      union_name: payload.union_name,
      label: payload.label as AddressLabel,
      is_default: payload.is_default,
      user_id: auth.user.id,
    })
    .select("id")
    .single();

  if (dbError || !data) return { ok: false, error: "Failed to save address." };

  revalidatePath(ROUTES.profile);
  return { ok: true, data: { id: data.id } };
}

export async function deleteAddressAction(
  addressId: string,
): Promise<ActionResult> {
  if (!isValidUUID(addressId)) return { ok: false, error: "Invalid address." };

  const auth = await requireUser();
  if (!auth.authorized) return { ok: false, error: "Unauthorized" };

  const supabase = await createClient();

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
  if (!isValidUUID(addressId)) return { ok: false, error: "Invalid address." };

  const auth = await requireUser();
  if (!auth.authorized) return { ok: false, error: "Unauthorized" };

  const supabase = await createClient();

  const { data: existing, error: fetchError } = await supabase
    .from("addresses")
    .select("id")
    .eq("id", addressId)
    .eq("user_id", auth.user.id)
    .single();

  if (fetchError || !existing)
    return { ok: false, error: "Address not found." };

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
