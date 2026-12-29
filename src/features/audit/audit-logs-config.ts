import type { ListParamsConfig } from "@/components/data-list/params";

export const AUDIT_LOGS_LIST_PARAMS: ListParamsConfig = {
  limit: 20,
  sortFields: ["createdAt"],
  defaultSortBy: "createdAt",
  defaultSortOrder: "desc",
  filters: [
    { name: "action" },
    { name: "resource" },
    { name: "userId" },
    { name: "ipAddress" },
    { name: "from" },
    { name: "to" },
  ],
};
