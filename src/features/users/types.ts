import { z } from "zod";

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  lastName: z.string(),
  email: z.string(),
  userName: z.string(),
  avatarUrl: z.string().nullish(),
  role: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  isActive: z.boolean(),
  lockedUntil: z.string().nullable(),
  failedLoginAttempts: z.number(),
  emailVerified: z.boolean(),
  hasPendingEmailChange: z.boolean(),
  hasPendingPasswordReset: z.boolean(),
  twoFactorEnabled: z.boolean().optional(),
  permissions: z.array(z.string()).optional(),
});

export const paginatedUsersSchema = z.object({
  data: z.array(userSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export const createUserResponseSchema = z.object({
  name: z.string(),
  lastName: z.string(),
  email: z.string(),
  userName: z.string(),
  role: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  isActive: z.boolean(),
});

export const unlockUserResponseSchema = z.object({
  message: z.string(),
  userId: z.string(),
});

export const userActionResponseSchema = z.object({
  message: z.string(),
  userId: z.string(),
});

export const cancelEmailChangeResponseSchema = z.object({
  message: z.string(),
});

export const resetUserTwoFactorResponseSchema = z.object({
  twoFactorEnabled: z.boolean(),
});

export const userMetricsSchema = z.object({
  total: z.number(),
  active: z.number(),
  locked: z.number(),
  unverifiedEmail: z.number(),
  newLast30Days: z.number(),
  newPrevious30Days: z.number(),
  roleDistribution: z.record(z.number()),
});

export type UserDTO = z.infer<typeof userSchema>;
export type PaginatedUsers = z.infer<typeof paginatedUsersSchema>;
export type CreateUserResponseDTO = z.infer<typeof createUserResponseSchema>;
export type UnlockUserResponseDTO = z.infer<typeof unlockUserResponseSchema>;
export type UserActionResponseDTO = z.infer<typeof userActionResponseSchema>;
export type CancelEmailChangeResponseDTO = z.infer<typeof cancelEmailChangeResponseSchema>;
export type ResetUserTwoFactorResponseDTO = z.infer<typeof resetUserTwoFactorResponseSchema>;
export type UserMetricsDTO = z.infer<typeof userMetricsSchema>;
