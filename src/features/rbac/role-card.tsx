import { useTranslation } from "react-i18next";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import type { RoleDTO } from "./types";

interface RoleCardProps {
  role: RoleDTO;
  wildcardTotal: number | undefined;
}

/**
 * @param props - `role` is the role the card renders; `wildcardTotal` is the catalogue size
 * that the `*` permission of a wildcard role expands to, `undefined` while the catalogue is
 * unavailable.
 * @returns One design card of the roles listing: name, pending member count, description,
 * the system and default pills, and the assigned permission count.
 */
export function RoleCard({ role, wildcardTotal }: RoleCardProps) {
  const { t } = useTranslation("rbac");
  const hasWildcard = role.permissionIds.includes("*");
  const assignedCount = hasWildcard
    ? (wildcardTotal ?? role.permissionIds.length)
    : role.permissionIds.length;

  return (
    <Card
      data-testid={`role-card-${role.name}`}
      className="border-panel-border bg-panel text-panel-foreground"
    >
      <CardContent className="flex flex-col gap-3 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-mono text-sm font-semibold">{role.name}</span>
          <span className="text-xs text-muted-foreground">{t("roles.card.membersPending")}</span>
        </div>
        <p className="text-sm text-muted-foreground">{role.description ?? "—"}</p>
        <div className="flex flex-wrap gap-2">
          {role.isSystem ? <Badge variant="secondary">{t("roles.badges.system")}</Badge> : null}
          {role.isDefault ? <Badge variant="outline">{t("roles.badges.default")}</Badge> : null}
        </div>
        <p className="text-sm">{t("roles.card.permissionsAssigned", { count: assignedCount })}</p>
      </CardContent>
    </Card>
  );
}
