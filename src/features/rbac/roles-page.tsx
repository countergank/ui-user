import { useTranslation } from "react-i18next";

import { ErrorView } from "@/components/error/error-view";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { usePermissionsCatalog } from "./hooks/use-permissions-catalog";
import { useRoles } from "./hooks/use-roles";
import { PermissionsMatrix } from "./permissions-matrix";
import { RoleCard } from "./role-card";

const CARD_SKELETONS = [0, 1, 2];
const MATRIX_SKELETON_ROWS = [0, 1, 2, 3, 4];

/**
 * @returns The roles and permissions screen of the console: the header with the computed
 * totals, one card per role, the permission matrix grouped by category, and the loading,
 * empty and error states of both catalogues.
 */
export function RolesPage() {
  const { t } = useTranslation("rbac");
  const { t: tCommon } = useTranslation();
  const roles = useRoles();
  const permissions = usePermissionsCatalog();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight">{t("roles.title")}</h1>
        {roles.data !== undefined && permissions.data !== undefined ? (
          <p className="text-sm text-muted-foreground">
            {t("roles.subtitle", {
              permissions: permissions.data.total,
              categories: new Set(permissions.data.data.map((permission) => permission.category))
                .size,
              systemRoles: roles.data.filter((role) => role.isSystem).length,
            })}
          </p>
        ) : null}
      </div>

      {roles.isError ? (
        <ErrorView
          title={tCommon("error.dataFetchTitle")}
          message={tCommon("error.genericMessage")}
          onRetry={() => {
            void roles.refetch();
          }}
        />
      ) : roles.isPending ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" data-testid="roles-loading">
          {CARD_SKELETONS.map((card) => (
            <Card key={card} className="border-panel-border bg-panel text-panel-foreground">
              <CardContent className="flex flex-col gap-3 p-5">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : roles.data.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("roles.empty")}</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {roles.data.map((role) => (
            <RoleCard key={role._id} role={role} wildcardTotal={permissions.data?.total} />
          ))}
        </div>
      )}

      {roles.isError || roles.isPending || roles.data.length === 0 ? null : permissions.isError ? (
        <ErrorView
          title={tCommon("error.dataFetchTitle")}
          message={tCommon("error.genericMessage")}
          onRetry={() => {
            void permissions.refetch();
          }}
        />
      ) : permissions.isPending ? (
        <Card
          data-testid="matrix-loading"
          className="border-panel-border bg-panel text-panel-foreground"
        >
          <CardContent className="flex flex-col gap-3 p-5">
            <Skeleton className="h-5 w-56" />
            {MATRIX_SKELETON_ROWS.map((row) => (
              <Skeleton key={row} className="h-8 w-full" />
            ))}
          </CardContent>
        </Card>
      ) : (
        <PermissionsMatrix roles={roles.data} permissions={permissions.data.data} />
      )}
    </div>
  );
}
