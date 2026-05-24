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
