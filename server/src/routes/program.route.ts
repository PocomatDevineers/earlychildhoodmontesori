import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { createProgramSchema, listProgramQuerySchema, programIdParamSchema, updateProgramSchema } from "../validators/program.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { createProgram, deleteProgram, listPrograms, listPublishedPrograms, updateProgram } from "../controllers/program.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";


const programRouter = Router();

programRouter.get(
    "/list-program",
    requireAuth,
    requireRole("ADMIN"),
    validate({ query: listProgramQuerySchema }),
    asyncHandler(listPrograms)
);

programRouter.get("/published-program", asyncHandler(listPublishedPrograms))

programRouter.post(
    "/create-program",
    validate({ body: createProgramSchema }),
    asyncHandler(createProgram)
);


programRouter.patch(
    "/update/:id",
    validate({ params: programIdParamSchema, body: updateProgramSchema }),
    asyncHandler(updateProgram)
);

programRouter.delete(
    "/delete/:id",
    validate({ params: programIdParamSchema }),
    asyncHandler(deleteProgram)
);

export default programRouter;