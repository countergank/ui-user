import { useQuery } from "@tanstack/react-query";

import { fetchPermissionsTotal } from "../permissions";

export const PERMISSIONS_TOTAL_QUERY_KEY = ["permissions", "total"] as const;

/**
 * @param enabled - whether the caller holds `permission:read`; the query stays idle without it,
 * so an unauthorized admin never triggers the catalogue request.
 * @returns The catalogue size, or `undefined` while it loads, after it fails or when the query
 * is disabled, so the header shows a placeholder instead of a wrong count.
 */
export function usePermissionsTotal(enabled: boolean): number | undefined {
  const query = useQuery({
    queryKey: PERMISSIONS_TOTAL_QUERY_KEY,
    queryFn: fetchPermissionsTotal,
    enabled,
  });

  return query.data;
}
