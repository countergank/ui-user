import { useTranslation } from "react-i18next";

import { ListRefreshButton } from "@/components/data-list/list-refresh-button";
import { Button } from "@/components/ui/button";
import { auditEntryMeta } from "@/features/audit/format";
import { useAuditLogs } from "@/features/audit/hooks/use-audit-logs";
import { isForbiddenError } from "@/features/authorization/forbidden";
import { useCan } from "@/features/authorization/hooks/use-can";
import { PERMISSIONS } from "@/features/authorization/permissions";

import { SectionCard } from "./detail-section";
import { formatRelative } from "./format";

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
  const canRead = useCan(PERMISSIONS.auditRead);
  const audit = useAuditLogs({ limit: ACTIVITY_AUDIT_LIMIT, userId }, canRead);
  const entries = audit.data?.data ?? [];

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
            title={t("detail.activity.viewerPending")}
          >
            {t("detail.activity.viewAll")}
          </Button>
        </div>
      }
    >
      {!canRead || isForbiddenError(audit.error) ? (
        <p role="alert" className="text-sm text-panel-subtle">
          {t("detail.activity.forbidden")}
        </p>
      ) : audit.isPending ? (
        <output className="text-sm text-panel-subtle">{t("detail.activity.loading")}</output>
      ) : audit.isError ? (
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
      ) : entries.length === 0 ? (
        <p className="text-sm text-panel-subtle">{t("detail.activity.empty")}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-mono text-xs">{entry.action}</span>
                <span className="truncate text-[11px] text-muted-foreground">
                  {auditEntryMeta(entry)}
                </span>
              </span>
              <span className="shrink-0 text-[11px] text-muted-foreground">
                {formatRelative(entry.createdAt, i18n.language)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
