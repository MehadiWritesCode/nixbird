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

import { MetadataRoute } from "next";
import { getAllProducts } from "@/lib/queries/products";
import { getDepartments, getCategoriesStatic } from "@/lib/queries/categories";

export const revalidate = 3600;

const VALID_GENDERS = ["men", "women"] as const;

const DEPLOY_DATE = new Date("2026-04-01");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const [products, departments] = await Promise.all([
    getAllProducts().catch(() => []),
    getDepartments().catch(() => []),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: DEPLOY_DATE,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: DEPLOY_DATE,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: DEPLOY_DATE,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  const departmentPages: MetadataRoute.Sitemap = departments.flatMap((dept) =>
    VALID_GENDERS.map((gender) => ({
      url: `${baseUrl}/${dept.slug}/${gender}`,
      lastModified: DEPLOY_DATE,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
  );

  const categoryResults = await Promise.all(
    departments.flatMap((dept) =>
      VALID_GENDERS.map(async (gender) => {
        const cats = await getCategoriesStatic(dept.slug, gender).catch(
          () => [],
        );
        return cats.map((cat) => ({
          url: `${baseUrl}/${dept.slug}/${gender}/${cat.slug}`,
          lastModified: DEPLOY_DATE,
          changeFrequency: "weekly" as const,
          priority: 0.8,
        }));
      }),
    ),
  );
  const categoryPages: MetadataRoute.Sitemap = categoryResults.flat();

  const productPages: MetadataRoute.Sitemap = products
    .filter(
      (p) =>
        p.categories?.departments?.slug &&
        VALID_GENDERS.includes(
          p.categories.gender as (typeof VALID_GENDERS)[number],
        ),
    )
    .map((p) => ({
      url: `${baseUrl}/${p.categories!.departments!.slug}/${p.categories!.gender}/${p.categories!.slug}/${p.slug}`,
      lastModified: p.updated_at
        ? new Date(p.updated_at)
        : new Date(p.created_at),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

  return [
    ...staticPages,
    ...departmentPages,
    ...categoryPages,
    ...productPages,
  ];
}
