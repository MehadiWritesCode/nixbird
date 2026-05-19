// constants/genders.ts
export const GENDERS = ["men", "women"] as const;
export type Gender = (typeof GENDERS)[number];

export const GENDER_LABELS: Record<Gender, string> = {
  men: "Men's",
  women: "Women's",
};
