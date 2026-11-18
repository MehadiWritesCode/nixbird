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

import { compressImage } from "./ImageCompress";

export async function uploadToCloudinary(file: File): Promise<string> {
  // Compress first
  const compressed = await compressImage(file, 1200, 0.8);

  const formData = new FormData();
  formData.append("file", compressed);
  formData.append(
    "upload_preset",
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!,
  );
  formData.append("folder", "nixbird/products");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!res.ok) throw new Error("Upload failed");

  const data = await res.json();
  return data.secure_url as string;
}

export async function uploadMultipleImages(files: File[]): Promise<string[]> {
  const urls = await Promise.all(files.map((file) => uploadToCloudinary(file)));
  return urls;
}
