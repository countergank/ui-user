import { z } from "zod";

import { httpClient } from "@/lib/session/session";

const permissionSchema = z.object({
  name: z.string(),
  description: z.string(),
});

const permissionsPageSchema = z.object({
  data: z.array(permissionSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

const PERMISSIONS_CATALOG_URL = "/permissions?page=1&limit=100";

export const PERMISSIONS_CATALOG_QUERY_KEY = ["permissions", "catalog"] as const;

/**
 * @returns The whole permissions catalogue from a single `GET /permissions` request (one page
 * with `limit=100`, the API maximum, so no label is lost to pagination): how many permissions
 * exist — `total`, read from the paginated envelope so the count stays right even when the
 * catalogue spans more than the requested page — and a name-to-description map.
 */
export async function fetchPermissionsCatalog(): Promise<{
  total: number;
  labels: Record<string, string>;
}> {
  const page = permissionsPageSchema.parse(
    await httpClient.request<unknown>(PERMISSIONS_CATALOG_URL),
  );

  return {
    total: page.total,
    labels: Object.fromEntries(
      page.data.map((permission) => [permission.name, permission.description]),
    ),
  };
}
