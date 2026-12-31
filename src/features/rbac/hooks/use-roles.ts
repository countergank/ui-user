import { useQuery } from "@tanstack/react-query";

import { fetchRoles } from "../api";

export const RBAC_ROLES_QUERY_KEY = ["rbac", "roles"] as const;

/**
 * @returns The roles catalog query with the loading, error and refetch state the page renders.
 */
export function useRoles() {
  return useQuery({
    queryKey: RBAC_ROLES_QUERY_KEY,
    queryFn: fetchRoles,
  });
}
