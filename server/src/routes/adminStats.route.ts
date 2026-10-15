// backend/routes/admin.js
import express from "express";

import Admission from "../models/Admission.js";
import { Staff } from "../models/Staff.js";
import { Program } from "../models/Programs.js";
import { Photo } from "../models/Photo.model.js";
import { Event } from "../models/Event.js";
import { Blog } from "../models/Blog.js";
import Testimonial from "../models/Testimonials.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const StatsRouter = express.Router();

/**
 * Counts documents where `submittedAt >= sinceDate` using aggregation.
 * Aggregation bypasses Mongoose's Date cast — operators go straight to MongoDB.
 */
async function countSince(model:any, sinceDate:any) {
  const result = await model.aggregate([
    { $match: { submittedAt: { $gte: sinceDate } } },
    { $count: "count" },
  ]);
  return result[0]?.count ?? 0;
}

/**
 * Counts documents where `eventDate >= sinceDate`.
 */
async function countUpcomingEvents(sinceDate:any) {
  const result = await Event.aggregate([
    {
      $match: {
        status: "published",
        eventDate: { $gte: sinceDate },
      },
    },
    { $count: "count" },
  ]);
  return result[0]?.count ?? 0;
}

StatsRouter.get(
  "/overview-stats",
  requireAuth,
  requireRole("ADMIN"),
  async (_req, res, next) => {
    try {
      const now = new Date();
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      // ─────────────────────────────────────────────
      // Use aggregation for anything with $gte
      // Use countDocuments only for plain equality
      // ─────────────────────────────────────────────
      const [
        admissionsTotal,
        admissionsPending,
        admissionsAccepted,
        admissionsThisMonth,       // ← aggregation

        staffTotal,
        staffActive,
        staffAdmins,
        staffTeachers,

        programsTotal,
        programsPublished,

        photosTotal,

        eventsTotal,
        eventsUpcoming,            // ← aggregation

        blogsTotal,
        blogsPublished,

        testimonialsTotal,
        testimonialsPending,
        testimonialsApproved,

        testimonialRatingAgg,
      ] = await Promise.all([
        Admission.countDocuments(),
        Admission.countDocuments({ status: "Pending" }),
        Admission.countDocuments({ status: "Accepted" }),
        countSince(Admission, monthStart),                    // ✅ no cast

        Staff.countDocuments({ deletedAt: null }),
        Staff.countDocuments({ status: "Active", deletedAt: null }),
        Staff.countDocuments({ role: "ADMIN", deletedAt: null }),
        Staff.countDocuments({ role: "TEACHER", deletedAt: null }),

        Program.countDocuments(),
        Program.countDocuments({ status: "published" }),

        Photo.countDocuments(),

        Event.countDocuments(),
        countUpcomingEvents(now),                             // ✅ no cast

        Blog.countDocuments(),
        Blog.countDocuments({ status: "published" }),

        Testimonial.countDocuments(),
        Testimonial.countDocuments({ status: "pending" }),
        Testimonial.countDocuments({ status: "approved" }),

        Testimonial.aggregate([
          { $match: { status: "approved" } },
          { $group: { _id: null, avg: { $avg: "$rating" } } },
        ]),
      ]);

      const avgRating = testimonialRatingAgg[0]?.avg ?? 0;

      return res.json({
        success: true,
        message: "Overview statistics retrieved",
        data: {
          admissions: {
            total: admissionsTotal,
            pending: admissionsPending,
            accepted: admissionsAccepted,
            thisMonth: admissionsThisMonth,
          },
          staff: {
            total: staffTotal,
            active: staffActive,
            admins: staffAdmins,
            teachers: staffTeachers,
          },
          content: {
            programs: programsTotal,
            publishedPrograms: programsPublished,
            photos: photosTotal,
            events: eventsTotal,
            upcomingEvents: eventsUpcoming,
            blogs: blogsTotal,
            publishedBlogs: blogsPublished,
          },
          testimonials: {
            total: testimonialsTotal,
            pending: testimonialsPending,
            approved: testimonialsApproved,
            averageRating: Math.round(avgRating * 10) / 10,
          },
        },
      });
    } catch (err) {
      console.error("[overview-stats] failed:", err);
      next(err);
    }
  },
);

export default StatsRouter;