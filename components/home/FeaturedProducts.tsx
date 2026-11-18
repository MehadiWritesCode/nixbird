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

import { ROUTES } from "@/constants/routes";
import { Product } from "@/types/product";
import HomeProductSection from "./ui/HomeProductSection";

type Props = {
  products: Product[];
};

export default function FeaturedProducts({ products }: Props) {
  return (
    <HomeProductSection
      eyebrow="Handpicked for you"
      title="Our Picks"
      viewAllHref={ROUTES.department("clothing", "men")}
      products={products}
    />
  );
}
