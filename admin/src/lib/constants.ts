export const APP = {
  name: "Early Childhood Montessori",
  shortName: "ECM Admin",
  logo: "/assets/school-logo.jpg",
} as const;

export const HTTP = {
  timeoutMs: 20_000,
  // Proactive refresh: refresh 2 min before 15-min access-token expiry
  accessTokenLifetimeMs: 15 * 60 * 1000,
  refreshLeadTimeMs: 2 * 60 * 1000,
} as const;

export const QUERY = {
  staleTime: 30_000,
  gcTime: 30 * 60_000,
  retryAttempts: 2,
} as const;

export const PAGINATION = {
  defaultLimit: 6,
  galleryLimit: 12,
  windowSize: 5,
} as const;

export const LIMITS = {
  name: { min: 2, max: 160 },
  email: { max: 200 },
  password: { min: 8, max: 200 },
  phone: { min: 5, max: 40 },
  text: { min: 2, max: 300 },
  description: { min: 10, max: 3000 },
  longText: { max: 12_000 },
  imageSizeMb: 5,
} as const;

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;