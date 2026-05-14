// Query keys — single source of truth for cache invalidation
export const accountKeys = {
  profile: (userId: string) => ["account", "profile", userId] as const,
  orders: (userId: string) => ["account", "orders", userId] as const,
  addresses: (userId: string) => ["account", "addresses", userId] as const,
};
