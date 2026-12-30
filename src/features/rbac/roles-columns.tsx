import { useTranslation } from "react-i18next";

import type { DataTableColumn } from "@/components/data-list/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import type { RoleDTO } from "./types";

const upper = (label: string): string => label.toUpperCase();

/**
 * @param onViewPermissions - opens the permission detail of the role the action belongs to.
 * @returns The column definitions of the roles table: name, description, the system and
 * default badges, the permission count and the action that reveals the role permissions.
 */
export function useRolesColumns(
  onViewPermissions: (role: RoleDTO) => void,
): DataTableColumn<RoleDTO>[] {
  const { t } = useTranslation("rbac");

  return [
    {
      key: "name",
      header: upper(t("roles.columns.name")),
      cell: (role) => <span className="text-sm font-medium">{role.name}</span>,
    },
    {
      key: "description",
      header: upper(t("roles.columns.description")),
      cell: (role) => role.description ?? "—",
    },
    {
      key: "system",
      header: upper(t("roles.columns.system")),
      cell: (role) =>
        role.isSystem ? <Badge variant="secondary">{t("roles.badges.system")}</Badge> : "—",
    },
    {
      key: "default",
      header: upper(t("roles.columns.default")),
      cell: (role) =>
        role.isDefault ? <Badge variant="outline">{t("roles.badges.default")}</Badge> : "—",
    },
    {
      key: "permissions",
      header: upper(t("roles.columns.permissions")),
      align: "right",
      cell: (role) => <span className="tabular-nums">{role.permissionIds.length}</span>,
    },
    {
      key: "actions",
      header: upper(t("roles.columns.actions")),
      align: "right",
      cell: (role) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={t("roles.actions.viewRole", { role: role.name })}
          onClick={() => {
            onViewPermissions(role);
          }}
        >
          {t("roles.actions.view")}
        </Button>
      ),
    },
  ];
}
