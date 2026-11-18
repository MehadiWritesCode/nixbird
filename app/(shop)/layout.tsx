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

import Footer from "@/components/layout/footer/Footer";
import Navbar from "@/components/layout/navbar/Navbar";
import {
  getDepartments,
  getCategoriesByDepartmentAndGender,
  type Category,
  type Department,
} from "@/lib/queries/categories";

export type DepartmentWithCategories = Department & {
  menCategories: Category[];
  womenCategories: Category[];
};

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const departments = await getDepartments();

  const departmentsWithCategories: DepartmentWithCategories[] =
    await Promise.all(
      departments.map(async (dept) => {
        const [menCategories, womenCategories] = await Promise.all([
          getCategoriesByDepartmentAndGender(dept.slug, "men"),
          getCategoriesByDepartmentAndGender(dept.slug, "women"),
        ]);
        return { ...dept, menCategories, womenCategories };
      }),
    );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar departments={departmentsWithCategories} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
