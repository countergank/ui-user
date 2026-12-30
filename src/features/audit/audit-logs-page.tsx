import { Eye } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { DataTable, type DataTableColumn } from "@/components/data-list/data-table";
import { useListParams } from "@/components/data-list/hooks/use-list-params";
import { ListPagination } from "@/components/data-list/list-pagination";
import { ListRefreshButton } from "@/components/data-list/list-refresh-button";
import { ErrorView } from "@/components/error/error-view";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useCan } from "@/features/authorization/hooks/use-can";
import { PERMISSIONS } from "@/features/authorization/permissions";

import { auditLogsQueryFromListParams } from "./api";
import { AuditLogDetailSheet } from "./audit-log-detail-sheet";
import { AUDIT_LOGS_LIST_PARAMS, type AuditFilterKey } from "./audit-logs-config";
import { auditStatusTone, formatAuditDate } from "./format";
import { useAuditLogs } from "./hooks/use-audit-logs";
import type { AuditLogEntryDTO } from "./types";

interface TextFilterSpec {
  name: Extract<AuditFilterKey, "action" | "resource" | "userId" | "ipAddress">;
  labelKey:
    | "audit.filters.action"
    | "audit.filters.resource"
    | "audit.filters.user"
    | "audit.filters.ip";
}

const TEXT_FILTERS: readonly TextFilterSpec[] = [
  { name: "action", labelKey: "audit.filters.action" },
  { name: "resource", labelKey: "audit.filters.resource" },
  { name: "userId", labelKey: "audit.filters.user" },
  { name: "ipAddress", labelKey: "audit.filters.ip" },
];

const ABSENT = "—";

/**
 * @returns The audit viewer page: a server-side paginated table of the audit trail with every
 * filter mirrored in the URL and a detail sheet per entry.
 */
export function AuditLogsPage() {
  const { t, i18n: i18nInstance } = useTranslation("ops");
  const { params, setFilter, setPage, clearFilters } = useListParams(AUDIT_LOGS_LIST_PARAMS);
  const canRead = useCan(PERMISSIONS.auditRead);
  const [detailTarget, setDetailTarget] = useState<AuditLogEntryDTO | null>(null);
  const logs = useAuditLogs(auditLogsQueryFromListParams(params), canRead);
  const language = i18nInstance.language;
  const rows = logs.data?.data ?? [];
  const today = new Date().toISOString().slice(0, 10);

  if (!canRead) {
    return null;
  }

  const columns: readonly DataTableColumn<AuditLogEntryDTO>[] = [
    {
      key: "date",
      header: t("audit.columns.date"),
      cell: (entry) => formatAuditDate(entry.createdAt, language),
    },
    {
      key: "user",
      header: t("audit.columns.user"),
      cell: (entry) => entry.userId ?? ABSENT,
    },
    {
      key: "action",
      header: t("audit.columns.action"),
      cell: (entry) => <span className="font-mono text-xs">{entry.action}</span>,
    },
    {
      key: "resource",
      header: t("audit.columns.resource"),
      cell: (entry) => entry.resource,
    },
    {
      key: "methodEndpoint",
      header: t("audit.columns.methodEndpoint"),
      cell: (entry) =>
        entry.httpMethod === null || entry.httpMethod === undefined ? (
          ABSENT
        ) : (
          <span className="font-mono text-xs">
            {`${entry.httpMethod} ${entry.endpoint ?? ""}`.trim()}
          </span>
        ),
    },
    {
      key: "status",
      header: t("audit.columns.status"),
      cell: (entry) => (
        <span className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${auditStatusTone(entry.statusCode)}`}
          />
          {entry.statusCode ?? ABSENT}
        </span>
      ),
    },
    {
      key: "duration",
      header: t("audit.columns.duration"),
      cell: (entry) =>
        entry.duration === null || entry.duration === undefined
          ? ABSENT
          : `${String(entry.duration)}ms`,
      align: "right",
    },
    {
      key: "ip",
      header: t("audit.columns.ip"),
      cell: (entry) => entry.ipAddress ?? ABSENT,
    },
    {
      key: "detail",
      header: <span className="sr-only">{t("audit.columns.detail")}</span>,
      cell: (entry) => (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("audit.detail.view", { action: entry.action })}
          onClick={() => {
            setDetailTarget(entry);
          }}
        >
          <Eye aria-hidden="true" className="h-4 w-4" />
        </Button>
      ),
      align: "right",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-2xl font-semibold tracking-tight">{t("audit.title")}</h1>
          {logs.isPending ? (
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {t("audit.loading")}
            </p>
          ) : null}
        </div>
        <ListRefreshButton
          label={t("audit.refresh")}
          onRefresh={() => {
            void logs.refetch();
          }}
          isRefreshing={logs.isFetching}
        />
      </div>

      <Card className="border-panel-border bg-panel text-panel-foreground">
        <CardContent className="flex flex-col gap-4 px-0 pt-6">
          {logs.isError ? (
            <div className="px-4">
              <ErrorView
                title={t("audit.errorTitle")}
                message={t("audit.error")}
                onRetry={() => {
                  void logs.refetch();
                }}
              />
              <Button type="button" variant="outline" size="sm" onClick={clearFilters}>
                {t("audit.filters.clear")}
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-end gap-2 px-4">
                {TEXT_FILTERS.map((filter) => (
                  <Input
                    key={filter.name}
                    type="text"
                    className="w-44 bg-canvas"
                    aria-label={t(filter.labelKey)}
                    placeholder={t(filter.labelKey)}
                    value={params.filters[filter.name] ?? ""}
                    onChange={(event) => {
                      setFilter(filter.name, event.target.value === "" ? null : event.target.value);
                    }}
                  />
                ))}
                <Input
                  type="date"
                  max={params.filters.to ?? today}
                  className="w-44 bg-canvas"
                  aria-label={t("audit.filters.from")}
                  value={params.filters.from ?? ""}
                  onChange={(event) => {
                    setFilter("from", event.target.value === "" ? null : event.target.value);
                  }}
                />
                <Input
                  type="date"
                  min={params.filters.from ?? undefined}
                  max={today}
                  className="w-44 bg-canvas"
                  aria-label={t("audit.filters.to")}
                  value={params.filters.to ?? ""}
                  onChange={(event) => {
                    setFilter("to", event.target.value === "" ? null : event.target.value);
                  }}
                />
                <Button type="button" variant="outline" onClick={clearFilters}>
                  {t("audit.filters.clear")}
                </Button>
              </div>
              <DataTable
                columns={columns}
                rows={rows}
                rowKey={(entry) => entry.id}
                caption={t("audit.title")}
                isLoading={logs.isPending}
                empty={
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    {t("audit.empty")}
                  </p>
                }
              />
              <div className="flex justify-end px-4 pb-2">
                <ListPagination
                  page={params.page}
                  limit={params.limit}
                  total={logs.data?.total ?? 0}
                  totalPages={logs.data?.totalPages ?? 0}
                  onPageChange={setPage}
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <AuditLogDetailSheet
        entry={detailTarget}
        open={detailTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDetailTarget(null);
          }
        }}
      />
    </div>
  );
}
