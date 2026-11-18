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

import { Loader2, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Tables } from "@/types/database.types";

import ImageUpload from "./ImageUpload";
import SizeStock from "./SizeStock";
import ProductFormSidebar from "./ProductFormSidebar";
import { useProductForm } from "../../hooks/useProductForm";

type Category = Pick<
  Tables<"categories">,
  "id" | "name" | "slug" | "gender" | "department_id"
>;
type Department = Pick<Tables<"departments">, "id" | "name" | "slug">;
type Product = Tables<"products">;

type Props = {
  categories: Category[];
  departments: Department[];
  product?: Product;
};

const inputCls =
  "w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-700 outline-none focus:border-stone-400 transition-colors bg-white tracking-wide";

export default function ProductForm({
  categories,
  departments,
  product,
}: Props) {
  const router = useRouter();
  const {
    form,
    setField,
    loading,
    error,
    slugChecking,
    slugAvailable,
    uploadingIndex,
    totalStock,
    isEdit,
    handleNameChange,
    handleSubmit,
    addVariant,
    removeVariant,
    updateVariant,
    toggleSize,
    handleVariantImageUpload,
  } = useProductForm(product);

  // Filter categories by both department and gender
  const filteredCategories = categories.filter(
    (c) =>
      c.gender === form.gender &&
      (form.department_id ? c.department_id === form.department_id : true),
  );

  return (
    <div className="p-6 lg:p-8 bg-stone-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => router.back()}
          className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        </button>
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1">
            {isEdit ? "Edit" : "New"} Product
          </p>
          <h1
            className="text-[28px] font-light text-stone-800 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            {isEdit ? product!.name : "Add Product"}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6">
          {/* Left column */}
          <div className="flex flex-col gap-5">
            {/* Basic Info */}
            <div className="bg-white border border-stone-200 p-6">
              <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-5">
                Basic Information
              </h2>
              <div className="flex flex-col gap-4">
                {/* Name */}
                <div>
                  <label className="text-[10px] tracking-[0.14em] uppercase text-stone-500 block mb-1.5">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Black Oversized Tee"
                    required
                    className={inputCls}
                  />
                </div>

                {/* Slug */}
                <div>
                  <label className="text-[10px] tracking-[0.14em] uppercase text-stone-500 block mb-1.5">
                    Slug *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => setField("slug", e.target.value)}
                      placeholder="black-oversized-tee"
                      required
                      className={`w-full border px-3 py-2.5 text-[13px] text-stone-700 outline-none transition-colors bg-white font-mono pr-8 ${
                        slugAvailable === false
                          ? "border-red-300 focus:border-red-400"
                          : slugAvailable === true
                            ? "border-emerald-300 focus:border-emerald-400"
                            : "border-stone-200 focus:border-stone-400"
                      }`}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {slugChecking ? (
                        <Loader2
                          className="w-3.5 h-3.5 text-stone-400 animate-spin"
                          strokeWidth={1.5}
                        />
                      ) : slugAvailable === true ? (
                        <span className="text-emerald-500 text-[11px]">✓</span>
                      ) : slugAvailable === false ? (
                        <span className="text-red-400 text-[11px]">✗</span>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-[11px] text-stone-400">
                      URL: /{form.gender}/
                      {filteredCategories.find((c) => c.id === form.category_id)
                        ?.slug ?? "category"}
                      /{form.slug || "slug"}
                    </p>
                    {slugAvailable === false && (
                      <p className="text-[11px] text-red-400">Already taken</p>
                    )}
                    {slugAvailable === true && (
                      <p className="text-[11px] text-emerald-500">Available</p>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-[10px] tracking-[0.14em] uppercase text-stone-500 block mb-1.5">
                    Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setField("description", e.target.value)}
                    placeholder={`## Description\nWrite product description here.\n\n## Features\n- Point 1\n- Point 2\n- Point 3`}
                    rows={8}
                    className="w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-700 outline-none focus:border-stone-400 transition-colors bg-white tracking-wide resize-y font-mono"
                  />
                  <p className="text-[11px] text-stone-400 mt-1">
                    Supports Markdown —{" "}
                    <code className="bg-stone-100 px-1">##</code> heading,{" "}
                    <code className="bg-stone-100 px-1">-</code> bullet points
                  </p>
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="bg-white border border-stone-200 p-6">
              <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-1.5">
                Product Images
              </h2>
              <p className="text-[11px] text-stone-400 mb-5">
                Main gallery — সব colors এর images এখানে দিন।
              </p>
              <ImageUpload
                images={form.images}
                onChange={(images) => setField("images", images)}
                maxImages={10}
              />
            </div>

            {/* Sizes & Stock */}
            <SizeStock
              variants={form.variants}
              totalStock={totalStock}
              uploadingIndex={uploadingIndex}
              toggleSize={toggleSize}
              addVariant={addVariant}
              removeVariant={removeVariant}
              updateVariant={updateVariant}
              handleVariantImageUpload={handleVariantImageUpload}
            />
          </div>

          {/* Right sidebar */}
          <ProductFormSidebar
            form={form}
            setField={setField}
            departments={departments}
            filteredCategories={filteredCategories}
            loading={loading}
            uploadingIndex={uploadingIndex}
            slugAvailable={slugAvailable}
            slugChecking={slugChecking}
            error={error}
            isEdit={isEdit}
          />
        </div>
      </form>
    </div>
  );
}
