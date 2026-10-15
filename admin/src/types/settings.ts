import { z } from "zod";

export const settingsSchema = z
  .object({
    schoolName: z.string().trim().min(2).max(120),
    adminName: z.string().trim().min(1).max(60),
    email: z.string().email().max(200),
    phone: z.string().trim().min(5).max(40),
    address: z.string().trim().min(3).max(300),
    workingDays: z.string().trim().min(3).max(60),
    openTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
    closeTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  })
  .refine((v) => v.openTime < v.closeTime, {
    message: "Closing time must be after opening time.",
    path: ["closeTime"],
  });

export type Settings = z.infer<typeof settingsSchema>;

export const defaultSettings: Settings = {
  schoolName: "Early Childhood Montessori",
  adminName: "Admin",
  email: "hello@sunrise-ec.edu.np",
  phone: "+977 1 555 0123",
  address: "Ward 4, Lalitpur, Bagmati Province, Nepal",
  workingDays: "Monday – Friday",
  openTime: "08:30",
  closeTime: "16:30",
};