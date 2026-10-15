import { ACCEPTED_IMAGE_TYPES, LIMITS } from "@/lib/constants";

export const PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^[\d+\-\s()]{7,}$/,
  time24h: /^(?:[01]\d|2[0-3]):[0-5]\d$/,
  dateISO: /^\d{4}-\d{2}-\d{2}$/,
} as const;

export const isValidEmail = (v: string) => PATTERNS.email.test(v.trim());
export const isValidPhone = (v: string) => PATTERNS.phone.test(v.trim());

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    return "Use JPG, PNG, WEBP or GIF.";
  }
  if (file.size > LIMITS.imageSizeMb * 1024 * 1024) {
    return `Image must be under ${LIMITS.imageSizeMb} MB.`;
  }
  return null;
}