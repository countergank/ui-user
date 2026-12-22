import { useQuery } from "@tanstack/react-query";

import { fetchPermissionsCatalog } from "../permissions";

export const PERMISSIONS_CATALOG_QUERY_KEY = ["permissions", "catalog"] as const;

/**
 * @param enabled - whether the caller holds `permission:read`; the query stays idle without
 * it, so an unauthorized admin never triggers the catalog request.
 * @returns The permission-catalog query plus `labels`: the descriptions from `GET /permissions`,
 * or an empty map while the catalog loads or after it fails, so the detail falls back to the
 * raw permission codes instead of breaking.
 */
export function usePermissionLabels(enabled: boolean) {
  const query = useQuery({
    queryKey: PERMISSIONS_CATALOG_QUERY_KEY,
    queryFn: fetchPermissionsCatalog,
    enabled,
  });

  return {
    ...query,
    labels: query.data?.labels ?? {},
  };
}
