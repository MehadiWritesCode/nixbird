"use client";

import { useState } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import { AdminCategory, createCategory } from "@/lib/queries/admin";

interface Props {
  categories: AdminCategory[];
  onSuccess: () => void;
}

function generateSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

export default function AddCategoryForm({ categories, onSuccess }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [gender, setGender] = useState<"men" | "women">("men");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setShowAdd(false);
    setName("");
    setSlug("");
    setError(null);
  };

  const handleAdd = async () => {
    if (!name.trim() || !slug.trim()) return;
    setLoading(true);
    setError(null);

    const maxOrder = Math.max(
      0,
      ...categories
        .filter((c) => c.gender === gender)
        .map((c) => c.sort_order ?? 0),
    );
    const { error } = await createCategory({
      name: name.trim(),
      slug: slug.trim(),
      gender,
      sort_order: maxOrder + 1,
    });

    if (error) {
      setError(error.message);
    } else {
      reset();
      onSuccess();
    }
    setLoading(false);
  };

  return (
    <>
      {/* Trigger button */}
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

      {/* Form panel */}
      {showAdd && (
        <div className="bg-white border border-stone-200 p-4 sm:p-5 mb-5">
          <h3 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-4">
            New Category
          </h3>
          {error && <p className="text-[12px] text-red-500 mb-3">{error}</p>}
          <div className="flex flex-col sm:grid sm:grid-cols-4 gap-3">
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSlug(generateSlug(e.target.value));
              }}
              placeholder="Category name"
              className="border border-stone-200 px-3 py-2 text-[13px] outline-none focus:border-stone-400 bg-white"
              autoFocus
            />
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="slug"
              className="border border-stone-200 px-3 py-2 text-[13px] outline-none focus:border-stone-400 bg-white font-mono"
            />
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as "men" | "women")}
              className="border border-stone-200 px-3 py-2 text-[13px] outline-none focus:border-stone-400 bg-white text-stone-700"
            >
              <option value="men">Men</option>
              <option value="women">Women</option>
            </select>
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
