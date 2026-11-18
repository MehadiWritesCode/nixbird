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
import Image from "next/image";
import { Upload, X, Loader2, GripVertical } from "lucide-react";
import { uploadToCloudinary } from "@/lib/utils/image/uploadImage";

type Props = {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
};

export default function ImageUpload({
  images,
  onChange,
  maxImages = 6,
}: Props) {
  const [uploading, setUploading] = useState<number[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;

    const remaining = maxImages - images.length;
    const toUpload = Array.from(files).slice(0, remaining);

    if (toUpload.length === 0) return;

    // Placeholder indices
    const startIndex = images.length;
    const placeholders = toUpload.map((_, i) => startIndex + i);
    setUploading(placeholders);

    // Upload all concurrently
    const results = await Promise.allSettled(
      toUpload.map((file) => uploadToCloudinary(file)),
    );

    const newUrls: string[] = [];
    results.forEach((result) => {
      if (result.status === "fulfilled") {
        newUrls.push(result.value);
      }
    });

    onChange([...images, ...newUrls]);
    setUploading([]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleRemove = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  // Drag to reorder
  const handleDragStart = (index: number) => setDragIndex(index);

  const handleDragEnter = (index: number) => setDropIndex(index);

  const handleDragEnd = () => {
    if (dragIndex !== null && dropIndex !== null && dragIndex !== dropIndex) {
      const reordered = [...images];
      const [moved] = reordered.splice(dragIndex, 1);
      reordered.splice(dropIndex, 0, moved);
      onChange(reordered);
    }
    setDragIndex(null);
    setDropIndex(null);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Upload Zone */}
      {images.length < maxImages && (
        <div
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          className={`border-2 border-dashed rounded-sm p-8 text-center cursor-pointer transition-colors ${
            dragOver
              ? "border-stone-400 bg-stone-50"
              : "border-stone-200 hover:border-stone-400 hover:bg-stone-50"
          }`}
        >
          <Upload
            className="w-6 h-6 text-stone-300 mx-auto mb-2"
            strokeWidth={1.5}
          />
          <p className="text-[13px] text-stone-500 tracking-wide">
            Drop images here or{" "}
            <span className="text-stone-800 underline underline-offset-2">
              browse
            </span>
          </p>
          <p className="text-[11px] text-stone-400 mt-1">
            JPG, PNG, WEBP — Max {maxImages} images — Auto compressed to WebP
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      )}

      {/* Image Grid */}
      {(images.length > 0 || uploading.length > 0) && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
          {/* Uploaded Images */}
          {images.map((url, index) => (
            <div
              key={url}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragEnter={() => handleDragEnter(index)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => e.preventDefault()}
              className={`relative aspect-square group cursor-grab active:cursor-grabbing transition-all ${
                dragIndex === index ? "opacity-40 scale-95" : ""
              } ${
                dropIndex === index && dragIndex !== index
                  ? "ring-2 ring-stone-800"
                  : ""
              }`}
            >
              <Image
                src={url}
                alt={`Product image ${index + 1}`}
                fill
                className="object-cover rounded-sm"
                sizes="120px"
              />

              {/* First image badge */}
              {index === 0 && (
                <span className="absolute bottom-1 left-1 bg-stone-800 text-white text-[8px] tracking-[0.06em] uppercase px-1.5 py-0.5 rounded-sm">
                  Main
                </span>
              )}

              {/* Drag handle */}
              <div className="absolute top-1 left-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <GripVertical
                  className="w-3 h-3 text-white drop-shadow"
                  strokeWidth={2}
                />
              </div>

              {/* Remove button */}
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="absolute top-1 right-1 w-5 h-5 bg-black/60 hover:bg-black text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" strokeWidth={2} />
              </button>
            </div>
          ))}

          {/* Uploading Placeholders */}
          {uploading.map((_, i) => (
            <div
              key={`uploading-${i}`}
              className="relative aspect-square bg-stone-100 rounded-sm flex items-center justify-center"
            >
              <Loader2
                className="w-5 h-5 text-stone-400 animate-spin"
                strokeWidth={1.5}
              />
            </div>
          ))}
        </div>
      )}

      {/* Count */}
      <p className="text-[11px] text-stone-400 tracking-wide">
        {images.length}/{maxImages} images
        {images.length > 0 && " — Drag to reorder"}
      </p>
    </div>
  );
}
