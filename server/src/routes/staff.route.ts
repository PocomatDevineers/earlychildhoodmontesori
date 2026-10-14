// src/routes/staff.routes.ts
import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import { validate } from "../middleware/validate.js";
import { createStaffSchema, listStaffQuerySchema, staffIdParamSchema, updateStaffSchema } from "../validators/staff.js";
import { createStaff, deleteStaff, getAllStaff, updateStaff } from "../controllers/staff.controller.js";
import { handleMulterError, uploadSingle } from "../middleware/upload.middleware.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const stafRouter = Router();

stafRouter.post(
  "/",

  requireAuth,
  requireRole("ADMIN"),
  uploadSingle("image"),
  handleMulterError,
  validate({ body: createStaffSchema }),
  asyncHandler(createStaff)
);


stafRouter.get(
  "/staff-all",
  validate({ query: listStaffQuerySchema }),
  asyncHandler(getAllStaff),
);


// ---- Update ----
stafRouter.patch(
  "/updadte/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate({ params: staffIdParamSchema }),
  uploadSingle("image"),
  handleMulterError,
  validate({ body: updateStaffSchema }),
  asyncHandler(updateStaff)
);

// ---- Delete ----
stafRouter.delete(
  "/delete/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate({ params: staffIdParamSchema }),
  asyncHandler(deleteStaff)
);




export default stafRouter;