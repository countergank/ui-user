import { useTranslation } from "react-i18next";

import { ListRefreshButton } from "@/components/data-list/list-refresh-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AuditEntryList, auditFeedStateOf } from "@/features/audit/audit-feed";
import { useAuditLogs } from "@/features/audit/hooks/use-audit-logs";
import { isForbiddenError } from "@/features/authorization/forbidden";
import { usePermissions } from "@/features/authorization/hooks/use-permissions";
import { PERMISSIONS, hasPermission } from "@/features/authorization/permissions";

const RECENT_AUDIT_LIMIT = 6;

/**
 * @returns The recent-audit side card of the users list, fed by the last entries of
 * `GET /admin/audit-logs` for `audit:read` holders, with the loading, empty, forbidden and error
 * states and a refresh that refetches it; the "Ver todo" shortcut stays disabled until the audit
 * viewer (#47) exists.
 */
export function RecentAuditCard() {
  const { t, i18n } = useTranslation("users");
  const { t: tCommon } = useTranslation();
  const { permissions, isLoading: permissionsLoading } = usePermissions();
  const canRead = hasPermission(permissions, PERMISSIONS.auditRead);
  const audit = useAuditLogs({ limit: RECENT_AUDIT_LIMIT }, canRead);
  const entries = audit.data?.data ?? [];
  const state = auditFeedStateOf({
    canRead,
    permissionsLoading,
    isPending: audit.isPending,
    isError: audit.isError,
    isForbidden: isForbiddenError(audit.error),
    count: entries.length,
  });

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
              title={tCommon("audit.viewerPending")}
            >
              {t("list.side.audit.seeAll")}
            </Button>
          </div>
        </div>
        {state === "forbidden" ? (
          <p role="alert" className="text-xs text-muted-foreground">
            {tCommon("audit.forbidden")}
          </p>
        ) : state === "loading" ? (
          <output className="text-xs text-muted-foreground">{t("list.side.audit.loading")}</output>
        ) : state === "error" ? (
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
        ) : state === "empty" ? (
          <p className="text-xs text-muted-foreground">{tCommon("audit.empty")}</p>
        ) : (
          <AuditEntryList entries={entries} language={i18n.language} />
        )}
      </CardContent>
    </Card>
  );
}
