import { httpClient } from "@/lib/session/session";

import { type RoleDTO, rolesPageSchema } from "./types";

const ROLES_URL = "/roles?page=1&limit=100";

/**
 * @returns Every role from `GET /roles`, validated against the paginated envelope. The whole
 * catalog is requested in one page (`limit=100`, the API maximum), so a role beyond a default
 * page is not lost to the listing.
 */
export async function fetchRoles(): Promise<RoleDTO[]> {
  const page = rolesPageSchema.parse(await httpClient.request<unknown>(ROLES_URL));

  return page.data;
}
