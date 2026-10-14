import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createTestimonialSchema, listTestimonialQuerySchema, testimonialIdParamSchema, updateTestimonialSchema, updateTestimonialStatusSchema } from "../validators/testimonial.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { createTestimonial, deleteTestimonial, listApprovedTestimonial, listTestimonials, updateTestimonial, updateTestimonialStatus } from "../controllers/testimonials.controller.js";


export const testimonialRouter = Router();


testimonialRouter.post("/testimonial-create", requireAuth, requireRole("ADMIN"), validate({ body: createTestimonialSchema }), asyncHandler(createTestimonial));

testimonialRouter.get("/list-testimonial",requireAuth,requireRole("ADMIN"), validate({ query: listTestimonialQuerySchema }), asyncHandler(listTestimonials));

testimonialRouter.get("/list-approved-testimonial",asyncHandler(listApprovedTestimonial))


// Update testimonial content
testimonialRouter.patch(
    "/update/:id",
    requireAuth,
    requireRole("ADMIN"),
    validate({
        params: testimonialIdParamSchema,
        body: updateTestimonialSchema,
    }),
    asyncHandler(updateTestimonial)
);




// Update only the status (approve / reject / revert to pending)
testimonialRouter.patch(
    "/testimonials/:id/status",
    requireAuth,
    requireRole("ADMIN"),
    validate({
        params: testimonialIdParamSchema,
        body: updateTestimonialStatusSchema,
    }),
    asyncHandler(updateTestimonialStatus)
);



// Delete
testimonialRouter.delete(
    "/delete/:id",
    requireAuth,
    requireRole("ADMIN"),
    validate({ params: testimonialIdParamSchema }),
    asyncHandler(deleteTestimonial)
);


// Get endpoints