# Admin: Categories and Departments

**URL:** `/admin/categories`
**Files:** `components/admin/categories/CategorManager.tsx`, `AddCategoryForm.tsx`, `lib/queries/admin.ts`

Structure: **Department** (e.g. Clothing) → **Category** (e.g. T-Shirt, for men or women).

## Departments

| Field | Rule |
| --- | --- |
| Name | Required |
| Slug | Lowercase letters, numbers, hyphens |
| Sort order | Number. Lower shows first |
| Active | On or off |

Functions: `getAdminDepartments`, `createDepartment`, `updateDepartment`, `deleteDepartment`.

## Categories

| Field | Rule |
| --- | --- |
| Name, slug | Required. Slug: lowercase letters, numbers, hyphens |
| Department | Required |
| Gender | `men` or `women` |
| Sort order | Number |
| Active | On or off |

Functions: `getAdminCategories`, `createCategory`, `updateCategory` (name, slug, active, sort order), `deleteCategory`.

> The gender and the department of an existing category cannot be changed with `updateCategory`.

## Effects on the Shop

- The navbar mega menu and home page categories are built from active departments and categories.
- A product can only use an **active** category.
- After any change the shop pages are refreshed.
- A new department or category gets its own shop URL, e.g. `/shoes/men/sneakers`.
