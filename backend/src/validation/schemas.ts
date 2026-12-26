// This file contains Zod rules for checking API request data.
import { z } from "zod";

// Login request rules.
export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
  role: z.enum(["ADMIN", "THERAPIST", "CUSTOMER"]).optional(),
}).strict();

// Login for one of the three application account areas.
export const roleLoginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
  role: z.enum(["ADMIN", "THERAPIST", "CUSTOMER"]),
}).strict();

// Public signup request rules. A visitor cannot choose an admin role.
export const signupSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  password: z.string().min(8),
  phone: z.string().trim().nullable().optional(),
}).strict();

// Admin creates staff accounts. The password can use a backend default.
export const createStaffSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  password: z.string().min(8).optional(),
  specialization: z.string().trim().nullable().optional(),
  profileImage: z.string().trim().nullable().optional(),
  isAvailable: z.boolean().optional(),
}).strict();

// These rules are reused by many request schemas.
const positiveId = z.number().int().positive();
const optionalText = z.string().trim().nullable().optional();
const optionalBoolean = z.boolean().optional();
const paginationQuery = {
  page: z.string().optional(),
  limit: z.string().optional(),
};

// Booking request rules.
export const createBookingSchema = z.object({
  userId: positiveId,
  teamId: positiveId,
  serviceId: positiveId,
  bookingDate: z.string().trim().min(1),
  startTime: z.string().trim().min(1),
  endTime: z.string().trim().min(1),
  totalPrice: z.number().nonnegative().optional(),
  notes: optionalText,
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]).optional(),
}).strict();

export const updateBookingSchema = createBookingSchema.partial();

export const bookingQuerySchema = z.object({
  ...paginationQuery,
  search: z.string().optional(),
  userId: z.string().optional(),
  teamId: z.string().optional(),
  serviceId: z.string().optional(),
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]).optional(),
  from: z.string().optional(),
  to: z.string().optional(),
}).strict();

// Brand request rules.
export const createBrandSchema = z.object({
  name: z.string().trim().min(1),
  image: optionalText,
  isActive: optionalBoolean,
}).strict();

export const updateBrandSchema = createBrandSchema.partial();

export const brandQuerySchema = z.object({
  ...paginationQuery,
  search: z.string().optional(),
  isActive: z.enum(["true", "false"]).optional(),
}).strict();

// Service request rules.
export const createServiceSchema = z.object({
  name: z.string().trim().min(1),
  category: z.string().trim().min(1),
  description: optionalText,
  price: z.number().nonnegative(),
  duration: z.number().int().positive(),
  image: optionalText,
  isActive: optionalBoolean,
}).strict();

export const updateServiceSchema = createServiceSchema.partial();

export const serviceQuerySchema = z.object({
  ...paginationQuery,
  search: z.string().optional(),
  isActive: z.enum(["true", "false"]).optional(),
}).strict();

// Team request rules.
export const createTeamSchema = z.object({
  userId: positiveId,
  name: z.string().trim().min(1),
  specialization: optionalText,
  experience: z.number().int().nonnegative().nullable().optional(),
  bio: optionalText,
  profileImage: optionalText,
  isAvailable: optionalBoolean,
}).strict();

export const updateTeamSchema = createTeamSchema.partial();

export const teamQuerySchema = z.object({
  ...paginationQuery,
  search: z.string().optional(),
  isAvailable: z.enum(["true", "false"]).optional(),
}).strict();

// User request rules.
export const createUserSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  password: z.string().min(6),
  phone: optionalText,
  role: z.enum(["CUSTOMER", "ADMIN", "THERAPIST"]).optional(),
  isActive: optionalBoolean,
}).strict();

export const updateUserSchema = createUserSchema.partial();

export const userQuerySchema = z.object({
  ...paginationQuery,
  search: z.string().optional(),
  role: z.enum(["CUSTOMER", "ADMIN", "THERAPIST"]).optional(),
  isActive: z.enum(["true", "false"]).optional(),
}).strict();

// Review request rules.
export const createReviewSchema = z.object({
  userId: positiveId,
  bookingId: positiveId,
  rating: z.number().int().min(1).max(5),
  comment: optionalText,
}).strict();

export const updateReviewSchema = createReviewSchema.partial();

export const reviewQuerySchema = z.object({
  ...paginationQuery,
  userId: z.string().optional(),
  bookingId: z.string().optional(),
  rating: z.string().optional(),
}).strict();

// Time-off request rules.
export const createTimeOffSchema = z.object({
  teamId: positiveId,
  startDate: z.string().trim().min(1),
  endDate: z.string().trim().min(1),
  reason: optionalText,
}).strict();

export const updateTimeOffSchema = createTimeOffSchema.partial();

export const timeOffQuerySchema = z.object({
  ...paginationQuery,
  teamId: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
}).strict();

// Working-schedule request rules.
export const createWorkingScheduleSchema = z.object({
  teamId: positiveId,
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().trim().min(1),
  endTime: z.string().trim().min(1),
  isWorking: optionalBoolean,
}).strict();

export const updateWorkingScheduleSchema = createWorkingScheduleSchema.partial();

export const workingScheduleQuerySchema = z.object({
  ...paginationQuery,
  teamId: z.string().optional(),
  dayOfWeek: z.string().optional(),
}).strict();

// Route parameter rules used by get, update, and delete requests.
export const idParamsSchema = z.object({
  id: z.string().regex(/^[1-9]\d*$/, "id must be a positive integer"),
}).strict();
