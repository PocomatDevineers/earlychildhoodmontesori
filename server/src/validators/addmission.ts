

import { z } from "zod";

const phoneRegex = /^\d{10}$/;

export const createApplicationSchema = z.object({
    childInfo: z.object({
        fullName: z
            .string()
            .min(2, "Name must be at least 2 characters")
            .max(100, "Name cannot exceed 100 characters")
            .trim(),
        dateOfBirth: z.coerce.date({
            message: "Date of birth is required",
        }),
        gender: z.enum(["Male", "Female", "Other", "Prefer not to say"], {
            message: "Gender must be one of: Male, Female, Other, Prefer not to say",
        }),
        // 👇 required now, matches the Mongoose schema
        applyingForProgram: z
            .string()
            .trim()
            .min(1, "Program selection is required")
            .max(120),
    }),

    guardianInfo: z.object({
        fullName: z.string().min(2, "Name must be at least 2 characters").trim(),
        phoneNumber: z
            .string()
            .regex(phoneRegex, "Phone number must be exactly 10 digits"),
        email: z.string().email("Please provide a valid email address").toLowerCase().trim(),
        homeAddress: z.string().min(5, "Address must be at least 5 characters").trim(),
    }),

    additionalInfo: z
        .object({
            previousSchool: z.string().trim().optional(),
            medicalConditions: z.string().trim().optional(),
            referralSource: z.string().trim().optional(),
        })
        .optional(),
});

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;






// List Query Validator (for admin dashboard fetching all applications)
export const listApplicationQuerySchema = z.object({
    search: z.string().optional(),
    status: z
        .enum(["All", "Pending", "Reviewed", "Accepted", "Rejected", "Waitlisted"])
        .optional()
        .default("All"),
    program:z.string().trim().min(1).max(120).optional(),
});

export type ListApplicationQuery = z.infer<typeof listApplicationQuerySchema>;












export const updateApplicationSchema = z
  .object({
    childInfo: z
      .object({
        fullName: z
          .string()
          .min(2, "Name must be at least 2 characters")
          .max(100, "Name cannot exceed 100 characters")
          .trim()
          .optional(),
        dateOfBirth: z.coerce.date().optional(),
        gender: z
          .enum(["Male", "Female", "Other", "Prefer not to say"])
          .optional(),
        applyingForProgram: z
          .enum(["Playgroup", "Nursery", "Kindergarten", "Primary"])
          .optional(),
      })
      .partial()
      .optional(),

    guardianInfo: z
      .object({
        fullName: z.string().min(2).max(100).trim().optional(),
        phoneNumber: z
          .string()
          .regex(/^\d{10}$/, "Phone number must be exactly 10 digits")
          .optional(),
        email: z.string().email("Invalid email").toLowerCase().trim().optional(),
        homeAddress: z.string().min(5).trim().optional(),
      })
      .partial()
      .optional(),

    additionalInfo: z
      .object({
        previousSchool: z.string().trim().optional(),
        medicalConditions: z.string().trim().optional(),
        referralSource: z.string().trim().optional(),
      })
      .partial()
      .optional(),
  })
  .strict() // reject unknown top-level keys
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided to update" },
  );

export type UpdateApplicationInput = z.infer<typeof updateApplicationSchema>;

// ---------- UPDATE STATUS ----------
export const updateApplicationStatusSchema = z.object({
  status: z.enum(
    ["Pending", "Reviewed", "Accepted", "Rejected", "Waitlisted"],
    {
      message:
        "Status must be one of: Pending, Reviewed, Accepted, Rejected, Waitlisted",
    },
  ),
});

export type UpdateApplicationStatusInput = z.infer<
  typeof updateApplicationStatusSchema
>;

// ---------- PARAM ----------
export const applicationIdParamSchema = z.object({
  id: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid application ID"),
});

export type ApplicationIdParam = z.infer<typeof applicationIdParamSchema>;