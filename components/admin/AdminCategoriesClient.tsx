"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Edit, Check, X, Loader2 } from "lucide-react";
import {
  AdminCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/queries/admin";

type Props = { categories: AdminCategory[] };

type SharedProps = {
  editingId: string | null;
  editName: string;
  editSlug: string;
  editLoading: boolean;
  setEditName: (v: string) => void;
  setEditSlug: (v: string) => void;
  setEditingId: (v: string | null) => void;
  handleEdit: (id: string) => void;
  handleToggleActive: (id: string, current: boolean) => void;
  handleDelete: (id: string, name: string) => void;
};

// ── Shared action buttons ──
function ActionButtons({
  cat,
  editingId,
  editLoading,
  setEditName,
  setEditSlug,
  setEditingId,
  handleEdit,
  handleToggleActive,
  handleDelete,
}: SharedProps & { cat: AdminCategory }) {
  if (editingId === cat.id) {
    return (
      <div className="flex items-center gap-1">
        <button
          onClick={() => handleEdit(cat.id)}
          disabled={editLoading}
          className="w-8 h-8 flex items-center justify-center text-emerald-500 hover:bg-emerald-50 rounded-sm transition-colors"
        >
          {editLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
          ) : (
            <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
          )}
        </button>
        <button
          onClick={() => setEditingId(null)}
          className="w-8 h-8 flex items-center justify-center text-stone-400 hover:bg-stone-100 rounded-sm transition-colors"
        >
          <X className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => handleToggleActive(cat.id, cat.is_active ?? true)}
        className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors text-[10px]"
        title={cat.is_active ? "Hide" : "Show"}
      >
        {cat.is_active ? "👁" : "👁‍🗨"}
      </button>
      <button
        onClick={() => {
          setEditingId(cat.id);
          setEditName(cat.name);
          setEditSlug(cat.slug);
        }}
        className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors"
      >
        <Edit className="w-3.5 h-3.5" strokeWidth={1.5} />
      </button>
      <button
        onClick={() => handleDelete(cat.id, cat.name)}
        className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-sm transition-colors"
      >
        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
      </button>
    </div>
  );
}

// ── Desktop table row ──
function CategoryRow({ cat, ...props }: SharedProps & { cat: AdminCategory }) {
  const { editingId, editName, editSlug, setEditName, setEditSlug } = props;
  const isEditing = editingId === cat.id;

  return (
    <tr className="border-b border-stone-50 hover:bg-stone-50 transition-colors">
      <td className="px-4 py-3">
        {isEditing ? (
          <input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="border border-stone-200 px-2 py-1.5 text-[13px] outline-none focus:border-stone-400 bg-white w-full"
            autoFocus
          />
        ) : (
          <span className="text-[13px] text-stone-700 font-medium">
            {cat.name}
          </span>
        )}
      </td>
      <td className="px-4 py-3">
        {isEditing ? (
          <input
            value={editSlug}
            onChange={(e) => setEditSlug(e.target.value)}
            className="border border-stone-200 px-2 py-1.5 text-[12px] outline-none focus:border-stone-400 bg-white font-mono w-full"
          />
        ) : (
          <span className="text-[12px] text-stone-400 font-mono">
            {cat.slug}
          </span>
        )}
      </td>
      <td className="px-4 py-3">
        <span
          className={`text-[10px] tracking-[0.08em] uppercase px-2 py-1 rounded-sm ${
            cat.is_active
              ? "bg-emerald-50 text-emerald-600"
              : "bg-stone-100 text-stone-400"
          }`}
        >
          {cat.is_active ? "Active" : "Hidden"}
        </span>
      </td>
      <td className="px-4 py-3">
        <ActionButtons cat={cat} {...props} />
      </td>
    </tr>
  );
}

// ── Mobile card ──
function CategoryCard({ cat, ...props }: SharedProps & { cat: AdminCategory }) {
  const { editingId, editName, editSlug, setEditName, setEditSlug } = props;
  const isEditing = editingId === cat.id;

  return (
    <div className="bg-white border border-stone-200 p-4">
      {isEditing ? (
        <div className="flex flex-col gap-2 mb-3">
          <input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            placeholder="Category name"
            className="border border-stone-200 px-2 py-1.5 text-[13px] outline-none focus:border-stone-400 bg-white w-full"
            autoFocus
          />
          <input
            value={editSlug}
            onChange={(e) => setEditSlug(e.target.value)}
            placeholder="slug"
            className="border border-stone-200 px-2 py-1.5 text-[12px] outline-none focus:border-stone-400 bg-white font-mono w-full"
          />
        </div>
      ) : (
        <div className="mb-3">
          <p className="text-[13px] text-stone-700 font-medium">{cat.name}</p>
          <p className="text-[11px] text-stone-400 font-mono mt-0.5">
            {cat.slug}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <span
          className={`text-[10px] tracking-[0.08em] uppercase px-2 py-1 rounded-sm ${
            cat.is_active
              ? "bg-emerald-50 text-emerald-600"
              : "bg-stone-100 text-stone-400"
          }`}
        >
          {cat.is_active ? "Active" : "Hidden"}
        </span>
        <ActionButtons cat={cat} {...props} />
      </div>
    </div>
  );
}

// ── Desktop table wrapper ──
function CategoryTable({
  title,
  cats,
  ...props
}: SharedProps & { title: string; cats: AdminCategory[] }) {
  return (
    <div className="bg-white border border-stone-200">
      <div className="px-4 sm:px-6 py-4 border-b border-stone-100">
        <h2 className="text-[13px] font-medium text-stone-700 tracking-wide">
          {title}
        </h2>
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b border-stone-100">
            {["Name", "Slug", "Status", "Actions"].map((h) => (
              <th
                key={h}
                className="text-left px-4 py-3 text-[10px] tracking-[0.14em] uppercase text-stone-400 font-normal"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cats.length === 0 ? (
            <tr>
              <td
                colSpan={4}
                className="text-center py-8 text-[12px] text-stone-400"
              >
                No categories yet
              </td>
            </tr>
          ) : (
            cats.map((cat) => <CategoryRow key={cat.id} cat={cat} {...props} />)
          )}
        </tbody>
      </table>
    </div>
  );
}

// ── Mobile card group ──
function CategoryCardGroup({
  title,
  cats,
  ...props
}: SharedProps & { title: string; cats: AdminCategory[] }) {
  return (
    <div>
      <p className="text-[11px] tracking-[0.14em] uppercase text-stone-400 font-medium mb-2 px-0.5">
        {title}
      </p>
      {cats.length === 0 ? (
        <div className="bg-white border border-stone-200 py-8 text-center text-[12px] text-stone-400">
          No categories yet
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {cats.map((cat) => (
            <CategoryCard key={cat.id} cat={cat} {...props} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminCategoriesClient({ categories }: Props) {
  const [, startTransition] = useTransition();
  const router = useRouter();

  const [showAdd, setShowAdd] = useState(false);
  const [addName, setAddName] = useState("");
  const [addSlug, setAddSlug] = useState("");
  const [addGender, setAddGender] = useState<"men" | "women">("men");
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  const generateSlug = (name: string) =>
    name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

  // ✅ FIXED: Uses server action createCategory (has requireAdmin + validation)
  const handleAdd = async () => {
    if (!addName.trim() || !addSlug.trim()) return;
    setAddLoading(true);
    setAddError(null);

    const maxOrder = Math.max(
      0,
      ...categories
        .filter((c) => c.gender === addGender)
        .map((c) => c.sort_order ?? 0),
    );

    const { error } = await createCategory({
      name: addName.trim(),
      slug: addSlug.trim(),
      gender: addGender,
      sort_order: maxOrder + 1,
    });

    if (error) {
      setAddError(error.message);
    } else {
      setAddName("");
      setAddSlug("");
      setShowAdd(false);
      startTransition(() => router.refresh());
    }
    setAddLoading(false);
  };

  // ✅ FIXED: Uses server action updateCategory (has requireAdmin + validation)
  const handleEdit = async (id: string) => {
    if (!editName.trim() || !editSlug.trim()) return;
    setEditLoading(true);

    const { error } = await updateCategory(id, {
      name: editName.trim(),
      slug: editSlug.trim(),
    });

    if (!error) {
      setEditingId(null);
      startTransition(() => router.refresh());
    }
    setEditLoading(false);
  };

  // ✅ FIXED: Uses server action updateCategory (has requireAdmin)
  const handleToggleActive = async (id: string, current: boolean) => {
    await updateCategory(id, { is_active: !current });
    startTransition(() => router.refresh());
  };

  // ✅ FIXED: Uses server action deleteCategory (has requireAdmin)
  const handleDelete = async (id: string, name: string) => {
    if (
      !confirm(
        `Delete "${name}"? Products in this category will be uncategorized.`,
      )
    )
      return;
    await deleteCategory(id);
    startTransition(() => router.refresh());
  };

  const sharedProps = {
    editingId,
    editName,
    editSlug,
    editLoading,
    setEditName,
    setEditSlug,
    setEditingId,
    handleEdit,
    handleToggleActive,
    handleDelete,
  };

  const menCategories = categories.filter((c) => c.gender === "men");
  const womenCategories = categories.filter((c) => c.gender === "women");

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-stone-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 sm:mb-8">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1">
            Manage
          </p>
          <h1
            className="text-[24px] sm:text-[28px] font-light text-stone-800 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Categories
          </h1>
        </div>
        <button
          onClick={() => {
            setShowAdd(true);
            setAddError(null);
          }}
          className="flex items-center gap-2 bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.12em] uppercase px-3 sm:px-4 py-2.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span className="hidden sm:inline">Add Category</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>

      {/* Add Form */}
      {showAdd && (
        <div className="bg-white border border-stone-200 p-4 sm:p-5 mb-5">
          <h3 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-4">
            New Category
          </h3>

          {/* ✅ Server-side error display */}
          {addError && (
            <p className="text-[12px] text-red-500 mb-3">{addError}</p>
          )}

          <div className="flex flex-col sm:grid sm:grid-cols-4 gap-3">
            <input
              value={addName}
              onChange={(e) => {
                setAddName(e.target.value);
                setAddSlug(generateSlug(e.target.value));
              }}
              placeholder="Category name"
              className="border border-stone-200 px-3 py-2 text-[13px] outline-none focus:border-stone-400 bg-white"
              autoFocus
            />
            <input
              value={addSlug}
              onChange={(e) => setAddSlug(e.target.value)}
              placeholder="slug"
              className="border border-stone-200 px-3 py-2 text-[13px] outline-none focus:border-stone-400 bg-white font-mono"
            />
            <select
              value={addGender}
              onChange={(e) => setAddGender(e.target.value as "men" | "women")}
              className="border border-stone-200 px-3 py-2 text-[13px] outline-none focus:border-stone-400 bg-white text-stone-700"
            >
              <option value="men">Men</option>
              <option value="women">Women</option>
            </select>
            <div className="flex gap-2">
              <button
                onClick={handleAdd}
                disabled={addLoading}
                className="flex-1 bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.12em] uppercase py-2 transition-colors disabled:opacity-50"
              >
                {addLoading ? (
                  <Loader2
                    className="w-3.5 h-3.5 animate-spin mx-auto"
                    strokeWidth={1.5}
                  />
                ) : (
                  "Add"
                )}
              </button>
              <button
                onClick={() => {
                  setShowAdd(false);
                  setAddName("");
                  setAddSlug("");
                  setAddError(null);
                }}
                className="px-3 border border-stone-200 text-stone-400 hover:text-stone-700 hover:bg-stone-50 transition-colors"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── DESKTOP TABLES (sm+) ── */}
      <div className="hidden sm:flex flex-col gap-5">
        <CategoryTable
          title="Men's Categories"
          cats={menCategories}
          {...sharedProps}
        />
        <CategoryTable
          title="Women's Categories"
          cats={womenCategories}
          {...sharedProps}
        />
      </div>

      {/* ── MOBILE CARDS (< sm) ── */}
      <div className="sm:hidden flex flex-col gap-6">
        <CategoryCardGroup
          title="Men's Categories"
          cats={menCategories}
          {...sharedProps}
        />
        <CategoryCardGroup
          title="Women's Categories"
          cats={womenCategories}
          {...sharedProps}
        />
      </div>
    </div>
  );
}
