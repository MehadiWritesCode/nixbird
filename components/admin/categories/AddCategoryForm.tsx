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

import { useState } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import {
  AdminCategory,
  AdminDepartment,
  createCategory,
} from "@/lib/queries/admin";

interface Props {
  categories: AdminCategory[];
  departments: AdminDepartment[];
  onSuccess: () => void;
}

function generateSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

export default function AddCategoryForm({
  categories,
  departments,
  onSuccess,
}: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [gender, setGender] = useState<"men" | "women">("men");
  const [departmentId, setDepartmentId] = useState<string>(
    departments[0]?.id ?? "",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeDepartments = departments.filter((d) => d.is_active);

  const reset = () => {
    setShowAdd(false);
    setName("");
    setSlug("");
    setDepartmentId(activeDepartments[0]?.id ?? "");
    setGender("men");
    setError(null);
  };

  const handleAdd = async () => {
    // Client-side validation mirrors server validation
    const trimmedName = name.trim();
    const trimmedSlug = slug.trim();

    if (!trimmedName || !trimmedSlug) {
      setError("Name and slug are required");
      return;
    }
    if (!departmentId) {
      setError("Department is required");
      return;
    }

    setLoading(true);
    setError(null);

    const maxOrder = Math.max(
      0,
      ...categories
        .filter((c) => c.gender === gender && c.department_id === departmentId)
        .map((c) => c.sort_order ?? 0),
    );

    const { error: serverError } = await createCategory({
      name: trimmedName,
      slug: trimmedSlug,
      department_id: departmentId,
      gender,
      sort_order: maxOrder + 1,
    });

    if (serverError) {
      setError(serverError.message);
    } else {
      reset();
      onSuccess();
    }
    setLoading(false);
  };

  // No active departments — guard
  if (activeDepartments.length === 0 && showAdd) {
    return (
      <div className="bg-amber-50 border border-amber-200 px-4 py-3 text-[12px] text-amber-700">
        No active departments found. Create a department first.
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => {
          setShowAdd(true);
          setError(null);
        }}
        className="flex items-center gap-2 bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.12em] uppercase px-3 sm:px-4 py-2.5 transition-colors"
      >
        <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
        <span className="hidden sm:inline">Add Category</span>
        <span className="sm:hidden">Add</span>
      </button>

      {showAdd && (
        <div className="bg-white border border-stone-200 p-4 sm:p-5 mb-5">
          <h3 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-4">
            New Category
          </h3>

          {error && (
            <p className="text-[12px] text-red-500 mb-3" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col sm:grid sm:grid-cols-5 gap-3">
            {/* Name */}
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSlug(generateSlug(e.target.value));
              }}
              placeholder="Category name"
              maxLength={80}
              className="border border-stone-200 px-3 py-2 text-[13px] outline-none text-stone-900 focus:border-stone-400 bg-white"
              autoFocus
            />

            {/* Slug */}
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="slug"
              maxLength={80}
              className="border border-stone-200 px-3 py-2 text-[13px] outline-none text-stone-900 focus:border-stone-400 bg-white font-mono"
            />

            {/* Department */}
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="border border-stone-200 px-3 py-2 text-[13px] outline-none focus:border-stone-400 bg-white text-stone-700"
            >
              {activeDepartments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            {/* Gender */}
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as "men" | "women")}
              className="border border-stone-200 px-3 py-2 text-[13px] outline-none focus:border-stone-400 bg-white text-stone-700"
            >
              <option value="men">Men</option>
              <option value="women">Women</option>
            </select>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={handleAdd}
                disabled={loading}
                className="flex-1 bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.12em] uppercase py-2 transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <Loader2
                    className="w-3.5 h-3.5 animate-spin mx-auto"
                    strokeWidth={1.5}
                  />
                ) : (
                  "Add"
                )}
              </button>
              <button
                onClick={reset}
                className="px-3 border border-stone-200 text-stone-400 hover:text-stone-700 hover:bg-stone-50 transition-colors"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
