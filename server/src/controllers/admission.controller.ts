// src/controllers/application.controller.ts
import type { Request, Response } from "express";
import { HttpError } from "../middleware/errorHandler.js";
import type { QueryFilter } from "mongoose";
import type { CreateApplicationInput, ListApplicationQuery, UpdateApplicationInput, UpdateApplicationStatusInput } from "../validators/addmission.js";
import Admission, { type IApplication } from "../models/Admission.js";





function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}




/**
 * @desc    Submit a new admission application
 * @route   POST /api/applications
 * @access  Public
 */
export async function createApplication(
  req: Request,
  res: Response
): Promise<void> {
  const validatedData = req.body as CreateApplicationInput;

  const existing = await Admission.findOne({
    "childInfo.fullName": validatedData.childInfo.fullName,
    "childInfo.dateOfBirth": validatedData.childInfo.dateOfBirth,
    "guardianInfo.email": validatedData.guardianInfo.email,
  }).lean();

  if (existing) {
    throw new HttpError(
      409,
      "An application for this child has already been submitted by this email."
    );
  }

  // 👇 Build an explicit payload — no `undefined` values, matches the schema exactly.
  const payload: IApplication = {
    childInfo: {
      fullName: validatedData.childInfo.fullName,
      dateOfBirth: validatedData.childInfo.dateOfBirth,
      gender: validatedData.childInfo.gender,
      applyingForProgram: validatedData.childInfo.applyingForProgram ?? "",
    },
    guardianInfo: {
      fullName: validatedData.guardianInfo.fullName,
      phoneNumber: validatedData.guardianInfo.phoneNumber,
      email: validatedData.guardianInfo.email,
      homeAddress: validatedData.guardianInfo.homeAddress,
    },
    additionalInfo: {
      previousSchool: validatedData.additionalInfo?.previousSchool ?? "",
      medicalConditions: validatedData.additionalInfo?.medicalConditions ?? "None",
      referralSource: validatedData.additionalInfo?.referralSource ?? "",
    },
    status: "Pending",
    submittedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  } as IApplication;

  const application = await Admission.create(payload);

  res.status(201).json({
    success: true,
    message: "Application submitted successfully",
    data: application,
  });
}







export async function getAllApplications(
  req: Request,
  res: Response
): Promise<void> {



  const { search, status, program } = req.query as unknown as ListApplicationQuery;



  // ---- Filtered query (what the grid shows) ----
  const filter: QueryFilter<IApplication> = {};

  if (status && status !== "All") {
    filter.status = status;
  }

  if (program && program !== "All") {
    filter["childInfo.applyingForProgram"] = program;
  }

  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { "childInfo.fullName": rx },
      { "guardianInfo.fullName": rx },
      { "guardianInfo.email": rx },
      { "guardianInfo.phoneNumber": rx },
    ];
  }

  const [applications, countAgg] = await Promise.all([
    Admission.find(filter)
      .sort({ submittedAt: -1 }) // Newest first
      .lean(),
    // Global counts for the status tab badges (unaffected by search filter)
    Admission.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
  ]);

  // Map the aggregation results into a friendly object
  const byStatus = countAgg.reduce<Record<string, number>>((acc, c) => {
    acc[c._id] = c.count;
    return acc;
  }, {});

  const counts = {
    All: Object.values(byStatus).reduce((a, b) => a + b, 0),
    Pending: byStatus.Pending ?? 0,
    Reviewed: byStatus.Reviewed ?? 0,
    Accepted: byStatus.Accepted ?? 0,
    Rejected: byStatus.Rejected ?? 0,
    Waitlisted: byStatus.Waitlisted ?? 0,
  };

  res.status(200).json({
    success: true,
    data: { applications, counts },
  });
}



export async function deleteApplication(
  req: Request,
  res: Response
): Promise<void> {




  // 3. Validate application ID
  const { id: applicationId } = req.params;

  if (!applicationId) {
    throw new HttpError(400, 'Application ID is required.');
  }



  // 4. Find and delete atomically
  const deletedApplication = await Admission.findOneAndDelete({
    _id: applicationId,
  }).lean();

  // 5. Handle not found
  if (!deletedApplication) {
    throw new HttpError(404, 'Application not found.');
  }



  // 7. Success response
  res.status(200).json({
    success: true,
    message: 'Application deleted successfully.',
    data: {
      applicationId,
      deletedAt: new Date().toISOString(),
    },
  });
}




export async function updateApplication(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = req.params;
  const validated = req.body as UpdateApplicationInput;

  // Build a patch document with only the keys the client actually sent.
  // Nested objects are merged at the subfield level — see `toPatch` below.
  const patch = buildPatch(validated);

  if (Object.keys(patch).length === 0) {
    throw new HttpError(400, "No valid fields to update.");
  }

  const updated = await Admission.findByIdAndUpdate(
    id,
    { $set: patch },
    {
      new: true,              // return the updated doc
      runValidators: true,    // apply the Mongoose schema's own validators
      context: "query",
    }
  ).lean();

  if (!updated) {
    throw new HttpError(404, "Application not found.");
  }

  res.status(200).json({
    success: true,
    message: "Application updated successfully.",
    data: updated,
  });
}


export async function updateApplicationStatus(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = req.params;
  const { status } = req.body as UpdateApplicationStatusInput;

  const updated = await Admission.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new HttpError(404, "Application not found.");
  }

  res.status(200).json({
    success: true,
    message: `Application marked as ${status}.`,
    data: updated,
  });
}


function buildPatch(input: UpdateApplicationInput): Record<string, unknown> {
  const patch: Record<string, unknown> = {};

  if (input.childInfo) {
    for (const [k, v] of Object.entries(input.childInfo)) {
      if (v !== undefined) patch[`childInfo.${k}`] = v;
    }
  }

  if (input.guardianInfo) {
    for (const [k, v] of Object.entries(input.guardianInfo)) {
      if (v !== undefined) patch[`guardianInfo.${k}`] = v;
    }
  }

  if (input.additionalInfo) {
    for (const [k, v] of Object.entries(input.additionalInfo)) {
      if (v !== undefined) patch[`additionalInfo.${k}`] = v;
    }
  }

  return patch;
}