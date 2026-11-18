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

// constants/sizeGuide.ts

export type SizeRow = {
  size: string;
  chest: string;
  waist: string;
  hip?: string;
  length?: string;
};

export type KidsSizeRow = {
  size: string;
  age: string;
  height: string;
  chest: string;
};

export type SizeGuide = {
  unit: string;
  howToMeasure: string[];
  sizes: SizeRow[] | KidsSizeRow[];
};

export const SIZE_GUIDES: Record<string, SizeGuide> = {
  tshirt: {
    unit: "cm",
    howToMeasure: [
      "Chest — Measure around the fullest part of your chest, keeping the tape horizontal.",
      "Waist — Measure around your natural waistline, keeping the tape comfortably loose.",
      "Length — Measure from the highest point of the shoulder to the hem.",
    ],
    sizes: [
      { size: "S",   chest: "86–91",  waist: "71–76",  length: "68" },
      { size: "M",   chest: "96–101", waist: "81–86",  length: "70" },
      { size: "L",   chest: "106–111",waist: "91–96",  length: "72" },
      { size: "XL",  chest: "116–121",waist: "101–106",length: "74" },
      { size: "XXL", chest: "126–131",waist: "111–116",length: "76" },
    ] as SizeRow[],
  },

  shirt: {
    unit: "cm",
    howToMeasure: [
      "Chest — Measure around the fullest part of your chest, keeping the tape horizontal.",
      "Waist — Measure around your natural waistline, keeping the tape comfortably loose.",
      "Length — Measure from the highest point of the shoulder to the hem.",
    ],
    sizes: [
      { size: "S",   chest: "88–93",  waist: "73–78",  length: "70" },
      { size: "M",   chest: "98–103", waist: "83–88",  length: "72" },
      { size: "L",   chest: "108–113",waist: "93–98",  length: "74" },
      { size: "XL",  chest: "118–123",waist: "103–108",length: "76" },
      { size: "XXL", chest: "128–133",waist: "113–118",length: "78" },
    ] as SizeRow[],
  },

  jersey: {
    unit: "cm",
    howToMeasure: [
      "Chest — Measure around the fullest part of your chest, keeping the tape horizontal.",
      "Waist — Measure around your natural waistline.",
      "Hip — Measure around the fullest part of your hips.",
    ],
    sizes: [
      { size: "S",   chest: "84–89",  waist: "69–74",  hip: "89–94"  },
      { size: "M",   chest: "94–99",  waist: "79–84",  hip: "99–104" },
      { size: "L",   chest: "104–109",waist: "89–94",  hip: "109–114"},
      { size: "XL",  chest: "114–119",waist: "99–104", hip: "119–124"},
      { size: "XXL", chest: "124–129",waist: "109–114",hip: "129–134"},
    ] as SizeRow[],
  },

  kids: {
    unit: "cm",
    howToMeasure: [
      "Height — Measure from the top of the head to the floor without shoes.",
      "Chest — Measure around the fullest part of the chest.",
    ],
    sizes: [
      { size: "2Y",  age: "1–2 yrs",  height: "86–92",  chest: "51–53" },
      { size: "4Y",  age: "3–4 yrs",  height: "98–104", chest: "54–56" },
      { size: "6Y",  age: "5–6 yrs",  height: "110–116",chest: "57–60" },
      { size: "8Y",  age: "7–8 yrs",  height: "122–128",chest: "61–64" },
      { size: "10Y", age: "9–10 yrs", height: "134–140",chest: "65–68" },
      { size: "12Y", age: "11–12 yrs",height: "146–152",chest: "69–72" },
    ] as KidsSizeRow[],
  },
};

// Category slug থেকে size guide key বের করা
export function getSizeGuideKey(categorySlug: string): keyof typeof SIZE_GUIDES {
  if (categorySlug.includes("kid") || categorySlug.includes("children")) return "kids";
  if (categorySlug.includes("jersey")) return "jersey";
  if (categorySlug.includes("shirt")) return "shirt";
  return "tshirt";
}
