import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { applicationIdParamSchema, createApplicationSchema, listApplicationQuerySchema, updateApplicationSchema, updateApplicationStatusSchema } from "../validators/addmission.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { createApplication, deleteApplication, getAllApplications, updateApplication, updateApplicationStatus } from "../controllers/admission.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";



export const applicationRouter = Router();

// --- Public Route: Submit Application ---
applicationRouter.post(
  "/create-adimission",
  validate({ body: createApplicationSchema }),
  asyncHandler(createApplication)
);



applicationRouter.get(
  "/all-adimission",
  requireAuth,
  requireRole("ADMIN"),
  validate({ query: listApplicationQuerySchema }),
  asyncHandler(getAllApplications)
);


applicationRouter.patch(
  "/update/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate({
    params: applicationIdParamSchema,
    body: updateApplicationSchema,
  }),
  asyncHandler(updateApplication)
);

// ---------- UPDATE STATUS ----------
applicationRouter.patch(
  "/update/:id/status",
  requireAuth,
  requireRole("ADMIN"),
  validate({
    params: applicationIdParamSchema,
    body: updateApplicationStatusSchema,
  }),
  asyncHandler(updateApplicationStatus)
);





applicationRouter.delete("/application/delete/:id", requireAuth, asyncHandler(deleteApplication));