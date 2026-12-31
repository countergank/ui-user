import { z } from "zod";

export const roleSchema = z.object({
  _id: z.string(),
  name: z.string(),
  description: z.string().nullish(),
  permissionIds: z.array(z.string()),
  isSystem: z.boolean(),
  isDefault: z.boolean(),
});

export const rolesPageSchema = z.object({
  data: z.array(roleSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export const permissionCategorySchema = z.enum(["user", "system"]);

export const permissionSchema = z.object({
  name: z.string(),
  description: z.string(),
  category: permissionCategorySchema.or(z.string()),
});

export const permissionsPageSchema = z.object({
  data: z.array(permissionSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export type RoleDTO = z.infer<typeof roleSchema>;

export type PermissionDTO = z.infer<typeof permissionSchema>;

export type PermissionsPageDTO = z.infer<typeof permissionsPageSchema>;
