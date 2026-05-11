export const ROLES = {
  USER: 0,
  ADMIN: 1,
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
