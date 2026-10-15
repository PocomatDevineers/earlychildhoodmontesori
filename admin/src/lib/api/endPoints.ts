// Single source of truth for every URL. Fixes the "addmission" typo everywhere.
export const ENDPOINTS = {
  auth: {
    login: "/auth/admin-login",
    logout: "/auth/admin-logout",
    me: "/auth/me",
    refresh: "/auth/refresh",
    forgotPassword: "/auth-password-reset/forgot-password",
    verifyOtp: "/auth-password-reset/verify-reset-otp",
    resetPassword: "/auth-password-reset/reset-password",
  },
  admissions: {
    list: "/admission/all-adimission",
    create: "/admission/create-admission",
    update: (id: string) => `/admission/update/${id}`,
    updateStatus: (id: string) => `/admission/update/${id}/status`,
    remove: (id: string) => `/admission/application/delete/${id}`,
  },
  staff: {
    list: "/staff/staff-all",
    create: "/staff",
    update: (id: string) => `/staff/update/${id}`,
    remove: (id: string) => `/staff/delete/${id}`,
  },
  programs: {
    list: "/programs/list-program",
    create: "/programs/create-program",
    update: (id: string) => `/programs/update/${id}`,
    remove: (id: string) => `/programs/delete/${id}`,
  },
  photos: {
    list: "/photo/list-photo",
    byId: (id: string) => `/photo/single-photo/${id}`,
    create: "/photo/create-photo",
    update: (id: string) => `/photo/update/${id}`,
    replaceImage: (id: string) => `/photo/replace/${id}/image`,
    remove: (id: string) => `/photo/delete/${id}`,
  },
  events: {
    list: "/events/list-event",
    byId: (id: string) => `/events/single-event/${id}`,
    create: "/events/create-event",
    update: (id: string) => `/events/update/${id}`,
    remove: (id: string) => `/events/delete/${id}`,
  },
  blogs: {
    list: "/blog/list-blog",
    byId: (id: string) => `/blog/single-blog/${id}`,
    create: "/blog/create-blog",
    update: (id: string) => `/blog/update/${id}`,
    replaceImage: (id: string) => `/blog/replace/${id}/image`,
    remove: (id: string) => `/blog/delete/${id}`,
  },
  testimonials: {
    list: "/testimonial/list-testimonial",
    create: "/testimonial/testimonial-create",
    update: (id: string) => `/testimonial/update/${id}`,
    updateStatus: (id: string) => `/testimonial/testimonials/${id}/status`,
    remove: (id: string) => `/testimonial/delete/${id}`,
  },
  overview: {
    stats: "/admin/overview-stats",
  },
} as const;