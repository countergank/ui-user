import { useState } from "react";
import { useTranslation } from "react-i18next";

import { DataTable } from "@/components/data-list/data-table";
import { ErrorView } from "@/components/error/error-view";
import { Card, CardContent } from "@/components/ui/card";

import { useRoles } from "./hooks/use-roles";
import { RolePermissionsSheet } from "./role-permissions-sheet";
import { useRolesColumns } from "./roles-columns";
import type { RoleDTO } from "./types";

/**
 * @returns The roles listing of the console: every role with its metadata and badges, the
 * permission detail in a sheet, and the loading, empty and error states.
 */
export function RolesPage() {
  const { t } = useTranslation("rbac");
  const { t: tCommon } = useTranslation();
  const [detailRole, setDetailRole] = useState<RoleDTO | null>(null);
  const roles = useRoles();
  const columns = useRolesColumns(setDetailRole);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight">{t("roles.title")}</h1>
      </div>

      <Card className="border-panel-border bg-panel text-panel-foreground">
        <CardContent className="flex flex-col gap-4 px-0 pt-6">
          {roles.isError ? (
            <ErrorView
              title={tCommon("error.dataFetchTitle")}
              message={tCommon("error.genericMessage")}
              onRetry={() => {
                void roles.refetch();
              }}
            />
          ) : (
            <DataTable
              columns={columns}
              rows={roles.data ?? []}
              rowKey={(role) => role._id}
              caption={t("roles.title")}
              isLoading={roles.isPending}
              empty={
                <p className="py-8 text-center text-sm text-muted-foreground">{t("roles.empty")}</p>
              }
            />
          )}
        </CardContent>
      </Card>

      <RolePermissionsSheet
        role={detailRole}
        open={detailRole !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDetailRole(null);
          }
        }}
      />
    </div>
  );
}
