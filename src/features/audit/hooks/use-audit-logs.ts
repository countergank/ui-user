import { useQuery } from "@tanstack/react-query";

import { type AuditLogsQuery, fetchAuditLogs } from "../api";
import { AUDIT_FILTER_KEYS } from "../audit-logs-config";

export const AUDIT_LOGS_QUERY_KEY = ["admin", "audit-logs"] as const;

/**
 * @param query - the same slice the fetcher receives, so two queries with different filters
 * never share a cache entry.
 * @returns The query key of one audit slice.
 */
export function auditLogsQueryKey(query: AuditLogsQuery) {
  return [
    ...AUDIT_LOGS_QUERY_KEY,
    query.limit,
    query.page ?? null,
    ...AUDIT_FILTER_KEYS.map((key) => query[key] ?? null),
  ] as const;
}

/**
 * @param query - the audit slice: the page size and the optional filters.
 * @param enabled - whether the caller holds `audit:read`; the query stays idle without it, so an
 * unauthorized session never triggers the audit request.
 * @returns The audit query with the loading, error and refetch state the consumers render.
 */
export function useAuditLogs(query: AuditLogsQuery, enabled: boolean) {
  return useQuery({
    queryKey: auditLogsQueryKey(query),
    queryFn: () => fetchAuditLogs(query),
    enabled,
  });
}
