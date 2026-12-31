import { useQuery } from "@tanstack/react-query";

import { fetchPermissionsCatalog } from "../api";

export const RBAC_PERMISSIONS_QUERY_KEY = ["rbac", "permissions"] as const;

/**
 * @returns The permissions catalogue query with the loading, error and refetch state the
 * permission matrix renders.
 */
export function usePermissionsCatalog() {
  return useQuery({
    queryKey: RBAC_PERMISSIONS_QUERY_KEY,
    queryFn: fetchPermissionsCatalog,
  });
}
