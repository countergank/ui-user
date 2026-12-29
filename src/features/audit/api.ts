import type { ListParams } from "@/components/data-list/params";
import { httpClient } from "@/lib/session/session";

import { type PaginatedAuditLogs, paginatedAuditLogsSchema } from "./types";

export const AUDIT_LOGS_PATH = "/admin/audit-logs";

export interface AuditLogsQuery {
  limit: number;
  page?: number;
  userId?: string;
  action?: string;
  resource?: string;
  from?: string;
  to?: string;
  ipAddress?: string;
}

/**
 * @param params - the URL-backed list params of the audit viewer.
 * @returns The audit query: the page size and page always travel, and each declared filter
 * travels only when the URL carries it.
 */
export function auditLogsQueryFromListParams(params: ListParams): AuditLogsQuery {
  return {
    limit: params.limit,
    page: params.page,
    userId: params.filters.userId,
    action: params.filters.action,
    resource: params.filters.resource,
    from: params.filters.from,
    to: params.filters.to,
    ipAddress: params.filters.ipAddress,
  };
}

/**
 * @param query - `limit` always travels; the remaining filters travel only when defined, and
 * `from` / `to` keep the date input's exact `YYYY-MM-DD` shape.
 * @returns The validated paginated envelope, so a contract drift fails here and not in the
 * viewer.
 */
export async function fetchAuditLogs(query: AuditLogsQuery): Promise<PaginatedAuditLogs> {
  const search = new URLSearchParams();

  search.set("limit", String(query.limit));
  if (query.page !== undefined) {
    search.set("page", String(query.page));
  }
  if (query.userId !== undefined) {
    search.set("userId", query.userId);
  }
  if (query.action !== undefined) {
    search.set("action", query.action);
  }
  if (query.resource !== undefined) {
    search.set("resource", query.resource);
  }
  if (query.from !== undefined) {
    search.set("from", query.from);
  }
  if (query.to !== undefined) {
    search.set("to", query.to);
  }
  if (query.ipAddress !== undefined) {
    search.set("ipAddress", query.ipAddress);
  }

  const raw = await httpClient.request<unknown>(`${AUDIT_LOGS_PATH}?${search.toString()}`);

  return paginatedAuditLogsSchema.parse(raw);
}
