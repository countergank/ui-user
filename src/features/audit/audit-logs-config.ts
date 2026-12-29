import type { FilterSpec, ListParamsConfig } from "@/components/data-list/params";

export const AUDIT_FILTER_KEYS = [
  "action",
  "resource",
  "userId",
  "ipAddress",
  "from",
  "to",
] as const;

export type AuditFilterKey = (typeof AUDIT_FILTER_KEYS)[number];

/**
 * The audit endpoint sorts newest first and accepts no sort parameter, so no field is sortable
 * in the table; the shared list-params contract still requires a default ordering.
 */
export const AUDIT_LOGS_LIST_PARAMS: ListParamsConfig = {
  limit: 20,
  sortFields: [],
  defaultSortBy: "createdAt",
  defaultSortOrder: "desc",
  filters: AUDIT_FILTER_KEYS.map((name): FilterSpec => ({ name })),
};
