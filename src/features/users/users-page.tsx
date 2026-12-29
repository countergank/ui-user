import { Download } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { DataTable } from "@/components/data-list/data-table";
import { useListParams } from "@/components/data-list/hooks/use-list-params";
import { ListPagination } from "@/components/data-list/list-pagination";
import { ListRefreshButton } from "@/components/data-list/list-refresh-button";
import { ErrorView } from "@/components/error/error-view";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Can } from "@/features/authorization/components/can";
import { useCan } from "@/features/authorization/hooks/use-can";
import { PERMISSIONS } from "@/features/authorization/permissions";

import { ActiveConfirmDialog } from "./components/active-confirm-dialog";
import { DeleteUserDialog } from "./components/delete-user-dialog";
import { UnlockConfirmDialog } from "./components/unlock-confirm-dialog";
import { usePermissionsCatalog } from "./hooks/use-permissions-catalog";
import { useRolesCatalog } from "./hooks/use-roles";
import { useUserMetrics } from "./hooks/use-user-metrics";
import { useUsers } from "./hooks/use-users";
import { RecentAuditCard } from "./recent-audit-card";
import { RolesDistributionCard } from "./roles-distribution-card";
import type { UserDTO } from "./types";
import { useUsersColumns } from "./users-columns";
import { exportUsersCsv } from "./users-export";
import { USERS_LIST_PARAMS } from "./users-list-config";
import { UsersToolbar } from "./users-toolbar";

const KPIS = [
  { key: "total", metric: "total", labelKey: "list.kpi.total", hintKey: "list.kpi.totalHint" },
  { key: "active", metric: "active", labelKey: "list.kpi.active", hintKey: "list.kpi.activeHint" },
  {
    key: "blocked",
    metric: "locked",
    labelKey: "list.kpi.blocked",
    hintKey: "list.kpi.blockedHint",
  },
  {
    key: "unverified",
    metric: "unverifiedEmail",
    labelKey: "list.kpi.unverified",
    hintKey: "list.kpi.unverifiedHint",
  },
] as const;

export function UsersPage() {
  const { t } = useTranslation("users");
  const { t: tCommon } = useTranslation();
  const { params, setFilter, setSort, setPage, setLimit } = useListParams(USERS_LIST_PARAMS);
  const [activeTarget, setActiveTarget] = useState<UserDTO | null>(null);
  const [unlockTarget, setUnlockTarget] = useState<UserDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserDTO | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const columns = useUsersColumns(setActiveTarget, setUnlockTarget, setDeleteTarget);
  const users = useUsers(params);
  const rolesCatalog = useRolesCatalog();
  const metrics = useUserMetrics();
  const metricsData = metrics.data;
  const canReadPermissions = useCan(PERMISSIONS.permissionRead);
  const permissionsCatalog = usePermissionsCatalog(canReadPermissions);
  const rolesCount = rolesCatalog.data?.length;
  const failedCounters = [
    ...(rolesCatalog.isError
      ? [
          {
            messageKey: "list.countersErrorRoles" as const,
            refetch: () => void rolesCatalog.refetch(),
          },
        ]
      : []),
    ...(permissionsCatalog.isError
      ? [
          {
            messageKey: "list.countersErrorPermissions" as const,
            refetch: () => void permissionsCatalog.refetch(),
          },
        ]
      : []),
  ];
  const countersMessage =
    failedCounters.length === 0
      ? null
      : failedCounters.length === 1
        ? t(failedCounters[0].messageKey)
        : t("list.countersError");

  const rows = users.data?.data ?? [];
  const total = users.data?.total ?? 0;
  const subtitle = canReadPermissions
    ? t("list.subtitle", {
        count: total,
        roles: rolesCount ?? "…",
        permissions: permissionsCatalog.total ?? "…",
      })
    : t("list.subtitleNoPermissions", { count: total, roles: rolesCount ?? "…" });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-2xl font-semibold tracking-tight">{t("list.title")}</h1>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
          {countersMessage === null ? null : (
            <p role="alert" className="flex flex-wrap items-center gap-3 text-sm text-destructive">
              {countersMessage}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  for (const failed of failedCounters) {
                    failed.refetch();
                  }
                }}
              >
                {tCommon("error.retry")}
              </Button>
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <ListRefreshButton
            label={tCommon("ui.list.refresh")}
            onRefresh={() => {
              void users.refetch();
            }}
            isRefreshing={users.isFetching}
          />
          <Button
            type="button"
            variant="outline"
            disabled={isExporting}
            onClick={() => {
              setIsExporting(true);
              void (async () => {
                try {
                  await exportUsersCsv(params);
                } catch {
                  toast.error(t("list.exportError"));
                } finally {
                  setIsExporting(false);
                }
              })();
            }}
          >
            <Download aria-hidden="true" className="mr-2 h-4 w-4" />
            {t("list.exportLabel")}
          </Button>
          <Can permission={PERMISSIONS.userCreate}>
            <Button type="button" asChild>
              <Link to="/app/users/new">{t("list.actions.create")}</Link>
            </Button>
          </Can>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.isError ? (
          <div className="sm:col-span-2 xl:col-span-4">
            <ErrorView
              title={tCommon("error.dataFetchTitle")}
              message={tCommon("error.genericMessage")}
              onRetry={() => {
                void metrics.refetch();
              }}
            />
          </div>
        ) : metricsData === undefined ? (
          <Card className="border-panel-border bg-panel text-panel-foreground sm:col-span-2 xl:col-span-4">
            <output className="block p-5 text-sm text-muted-foreground">
              {t("list.metrics.loading")}
            </output>
          </Card>
        ) : (
          KPIS.map((kpi) => (
            <Card
              key={kpi.key}
              data-testid={`kpi-${kpi.key}`}
              className="border-panel-border bg-panel text-panel-foreground"
            >
              <CardContent className="flex flex-col gap-2 p-5">
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
                  {t(kpi.labelKey)}
                </span>
                <span className="font-display text-2xl font-semibold tabular-nums">
                  {metricsData[kpi.metric].toLocaleString()}
                </span>
                <span className="text-xs text-muted-foreground">{t(kpi.hintKey)}</span>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card className="border-panel-border bg-panel text-panel-foreground">
          <CardContent className="flex flex-col gap-4 px-0 pt-6">
            {users.isError ? (
              <ErrorView
                title={tCommon("error.dataFetchTitle")}
                message={tCommon("error.genericMessage")}
                onRetry={() => {
                  void users.refetch();
                }}
              />
            ) : (
              <>
                <div className="px-4">
                  <UsersToolbar
                    role={params.filters.role}
                    roles={rolesCatalog.roles}
                    onRoleChange={(role) => {
                      setFilter("role", role);
                    }}
                    limit={params.limit}
                    onLimitChange={setLimit}
                  />
                </div>
                <DataTable
                  columns={columns}
                  rows={rows}
                  rowKey={(user) => user.id}
                  caption={t("list.title")}
                  isLoading={users.isPending}
                  sortBy={params.sortBy}
                  sortOrder={params.sortOrder}
                  onSort={setSort}
                  empty={
                    <div className="flex flex-col items-center gap-3 py-8">
                      <p className="text-sm text-muted-foreground">{t("list.empty")}</p>
                      <Can permission={PERMISSIONS.userCreate}>
                        <Button type="button" asChild>
                          <Link to="/app/users/new">{t("list.actions.create")}</Link>
                        </Button>
                      </Can>
                    </div>
                  }
                />
                <div className="flex justify-end px-4 pb-2">
                  <ListPagination
                    page={params.page}
                    limit={params.limit}
                    total={total}
                    totalPages={users.data?.totalPages ?? 0}
                    onPageChange={setPage}
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>
        <div className="flex min-w-0 flex-col gap-4">
          <RolesDistributionCard
            roleDistribution={metricsData?.roleDistribution}
            total={metricsData?.total}
            isError={metrics.isError}
          />
          <RecentAuditCard />
        </div>
      </div>

      <ActiveConfirmDialog
        user={activeTarget}
        open={activeTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setActiveTarget(null);
          }
        }}
      />

      <UnlockConfirmDialog
        user={unlockTarget}
        open={unlockTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setUnlockTarget(null);
          }
        }}
      />

      <DeleteUserDialog
        user={deleteTarget}
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
