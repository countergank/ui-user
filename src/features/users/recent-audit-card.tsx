import { useTranslation } from "react-i18next";

import { ListRefreshButton } from "@/components/data-list/list-refresh-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { auditEntryMeta } from "@/features/audit/format";
import { useAuditLogs } from "@/features/audit/hooks/use-audit-logs";
import type { AuditLogEntryDTO } from "@/features/audit/types";
import { isForbiddenError } from "@/features/authorization/forbidden";
import { useCan } from "@/features/authorization/hooks/use-can";
import { PERMISSIONS } from "@/features/authorization/permissions";

import { formatRelative } from "./users-detail/format";

const RECENT_AUDIT_LIMIT = 6;

function toneOf(statusCode: number | null | undefined): string {
  if (statusCode === null || statusCode === undefined) {
    return "bg-accent-foreground";
  }
  if (statusCode >= 500) {
    return "bg-destructive";
  }
  if (statusCode >= 400) {
    return "bg-warning";
  }

  return "bg-success";
}

interface AuditRowProps {
  entry: AuditLogEntryDTO;
  language: string;
}

function AuditRow({ entry, language }: AuditRowProps) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${toneOf(entry.statusCode)}`}
      />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-mono text-xs">{entry.action}</span>
        <span className="truncate text-[11px] text-muted-foreground">{auditEntryMeta(entry)}</span>
      </span>
      <span className="shrink-0 text-[11px] text-muted-foreground">
        {formatRelative(entry.createdAt, language)}
      </span>
    </div>
  );
}

/**
 * @returns The recent-audit side card of the users list, fed by the last entries of
 * `GET /admin/audit-logs` for `audit:read` holders, with the loading, empty, forbidden and error
 * states and a refresh that refetches it; the "Ver todo" shortcut stays disabled until the audit
 * viewer (#47) exists.
 */
export function RecentAuditCard() {
  const { t, i18n } = useTranslation("users");
  const { t: tCommon } = useTranslation();
  const canRead = useCan(PERMISSIONS.auditRead);
  const audit = useAuditLogs({ limit: RECENT_AUDIT_LIMIT }, canRead);
  const entries = audit.data?.data ?? [];

  return (
    <Card className="border-panel-border bg-panel text-panel-foreground">
      <CardContent className="flex flex-col gap-3 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">{t("list.side.audit.title")}</h2>
          <div className="flex items-center gap-1">
            {canRead ? (
              <ListRefreshButton
                label={t("list.side.audit.refresh")}
                isRefreshing={audit.isRefetching}
                className="h-7 w-7"
                onRefresh={() => {
                  void audit.refetch();
                }}
              />
            ) : null}
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto p-0 font-mono text-[11px] text-muted-foreground"
              disabled
              title={t("list.side.audit.viewerPending")}
            >
              {t("list.side.audit.seeAll")}
            </Button>
          </div>
        </div>
        {!canRead || isForbiddenError(audit.error) ? (
          <p role="alert" className="text-xs text-muted-foreground">
            {t("list.side.audit.forbidden")}
          </p>
        ) : audit.isPending ? (
          <output className="text-xs text-muted-foreground">{t("list.side.audit.loading")}</output>
        ) : audit.isError ? (
          <div role="alert" className="flex flex-col items-start gap-2">
            <p className="text-xs text-muted-foreground">{t("list.side.audit.error")}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                void audit.refetch();
              }}
            >
              {tCommon("error.retry")}
            </Button>
          </div>
        ) : entries.length === 0 ? (
          <p className="text-xs text-muted-foreground">{t("list.side.audit.empty")}</p>
        ) : (
          entries.map((entry) => <AuditRow key={entry.id} entry={entry} language={i18n.language} />)
        )}
      </CardContent>
    </Card>
  );
}
