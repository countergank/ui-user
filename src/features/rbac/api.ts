import { httpClient } from "@/lib/session/session";

import {
  type PermissionsPageDTO,
  type RoleDTO,
  permissionsPageSchema,
  rolesPageSchema,
} from "./types";

const ROLES_URL = "/roles?page=1&limit=100";
const PERMISSIONS_URL = "/permissions?page=1&limit=100";

/**
 * @returns Every role from `GET /roles`, validated against the paginated envelope. The whole
 * catalog is requested in one page (`limit=100`, the API maximum), so a role beyond a default
 * page is not lost to the listing.
 */
export async function fetchRoles(): Promise<RoleDTO[]> {
  const page = rolesPageSchema.parse(await httpClient.request<unknown>(ROLES_URL));

  return page.data;
}

/**
 * @returns The whole permissions catalogue from `GET /permissions`, validated against the
 * paginated envelope: the permission rows with their category for the matrix and the envelope
 * `total` that the page header and the wildcard count read. One page with `limit=100` (the
 * API maximum) keeps the matrix complete.
 */
export async function fetchPermissionsCatalog(): Promise<PermissionsPageDTO> {
  return permissionsPageSchema.parse(await httpClient.request<unknown>(PERMISSIONS_URL));
}
