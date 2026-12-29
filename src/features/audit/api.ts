import type { ListParams } from "@/components/data-list/params";
import { httpClient } from "@/lib/session/session";

import { AUDIT_FILTER_KEYS } from "./audit-logs-config";
import { type PaginatedAuditLogs, paginatedAuditLogsSchema } from "./types";

export const AUDIT_LOGS_PATH = "/admin/audit-logs";

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function dayStart(value: string): string {
  return DAY_PATTERN.test(value) ? `${value}T00:00:00.000Z` : value;
}

function dayEnd(value: string): string {
  return DAY_PATTERN.test(value) ? `${value}T23:59:59.999Z` : value;
}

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
  const query: AuditLogsQuery = { limit: params.limit, page: params.page };

  for (const key of AUDIT_FILTER_KEYS) {
    query[key] = params.filters[key];
  }

  return query;
}

/**
 * @param query - `limit` always travels and the remaining filters travel only when defined.
 * `from` / `to` accept the date input's `YYYY-MM-DD` shape and are widened to the whole UTC day
 * (`T00:00:00.000Z` / `T23:59:59.999Z`); a full ISO datetime travels unchanged.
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
    search.set("from", dayStart(query.from));
  }
  if (query.to !== undefined) {
    search.set("to", dayEnd(query.to));
  }
  if (query.ipAddress !== undefined) {
    search.set("ipAddress", query.ipAddress);
  }

  const raw = await httpClient.request<unknown>(`${AUDIT_LOGS_PATH}?${search.toString()}`);

  return paginatedAuditLogsSchema.parse(raw);
}
