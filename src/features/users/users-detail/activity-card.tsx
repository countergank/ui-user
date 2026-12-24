import { useTranslation } from "react-i18next";

import { ListRefreshButton } from "@/components/data-list/list-refresh-button";
import { Button } from "@/components/ui/button";
import { AuditEntryList, auditFeedStateOf } from "@/features/audit/audit-feed";
import { useAuditLogs } from "@/features/audit/hooks/use-audit-logs";
import { isForbiddenError } from "@/features/authorization/forbidden";
import { usePermissions } from "@/features/authorization/hooks/use-permissions";
import { PERMISSIONS, hasPermission } from "@/features/authorization/permissions";

import { SectionCard } from "./detail-section";

const ACTIVITY_AUDIT_LIMIT = 5;

interface ActivityCardProps {
  userId: string;
}

/**
 * @param userId - the user whose trail is shown; it travels as the `userId` filter of
 * `GET /admin/audit-logs`.
 * @returns The activity card of the admin detail, fed by that user's audit entries for
 * `audit:read` holders, with the loading, empty, forbidden and error states and a refresh that
 * refetches it; the "Ver todo" shortcut stays disabled until the audit viewer (#47) exists.
 */
export function ActivityCard({ userId }: ActivityCardProps) {
  const { t, i18n } = useTranslation("users");
  const { t: tCommon } = useTranslation();
  const { permissions, isLoading: permissionsLoading } = usePermissions();
  const canRead = hasPermission(permissions, PERMISSIONS.auditRead);
  const audit = useAuditLogs({ limit: ACTIVITY_AUDIT_LIMIT, userId }, canRead);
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
    <SectionCard
      title={t("detail.activity.title")}
      meta={
        <div className="flex items-center gap-1">
          {canRead ? (
            <ListRefreshButton
              label={t("detail.activity.refresh")}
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
            className="h-auto p-0 text-xs"
            disabled
            title={tCommon("audit.viewerPending")}
          >
            {t("detail.activity.viewAll")}
          </Button>
        </div>
      }
    >
      {state === "forbidden" ? (
        <p role="alert" className="text-sm text-panel-subtle">
          {tCommon("audit.forbidden")}
        </p>
      ) : state === "loading" ? (
        <output className="text-sm text-panel-subtle">{t("detail.activity.loading")}</output>
      ) : state === "error" ? (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-sm text-panel-subtle">{t("detail.activity.error")}</p>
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
        <p className="text-sm text-panel-subtle">{tCommon("audit.empty")}</p>
      ) : (
        <AuditEntryList entries={entries} language={i18n.language} />
      )}
    </SectionCard>
  );
}
