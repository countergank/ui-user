import { useQuery } from "@tanstack/react-query";

import { PERMISSIONS_CATALOG_QUERY_KEY, fetchPermissionsCatalog } from "../permissions";

/**
 * @param enabled - whether the caller holds `permission:read`; the query stays idle without it,
 * so an unauthorized admin never triggers the catalogue request.
 * @returns The catalogue size plus `isError` and `refetch`: `total` is `undefined` while it
 * loads, after it fails or when the query is disabled, so the header shows a placeholder
 * instead of a wrong count, and the caller can surface and retry a failed count.
 */
export function usePermissionsCatalog(enabled: boolean) {
  const query = useQuery({
    queryKey: PERMISSIONS_CATALOG_QUERY_KEY,
    queryFn: fetchPermissionsCatalog,
    enabled,
  });

  return { total: query.data?.total, isError: query.isError, refetch: query.refetch };
}
