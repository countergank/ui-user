import { httpClient } from "@/lib/session/session";

import { type PaginatedAuditLogs, paginatedAuditLogsSchema } from "./types";

export const AUDIT_LOGS_PATH = "/admin/audit-logs";

export interface AuditLogsQuery {
  limit: number;
  userId?: string;
}

/**
 * @param query - `limit` always travels; `userId` narrows the trail to one user and is the only
 * filter the cards of the users module need.
 * @returns The validated paginated envelope, so a contract drift fails here and not in the cards.
 */
export async function fetchAuditLogs(query: AuditLogsQuery): Promise<PaginatedAuditLogs> {
  const search = new URLSearchParams();

  search.set("limit", String(query.limit));
  if (query.userId !== undefined) {
    search.set("userId", query.userId);
  }

  const raw = await httpClient.request<unknown>(`${AUDIT_LOGS_PATH}?${search.toString()}`);

  return paginatedAuditLogsSchema.parse(raw);
}
