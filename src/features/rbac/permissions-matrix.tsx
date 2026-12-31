import { Fragment } from "react";
import { useTranslation } from "react-i18next";

import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { PermissionDTO, RoleDTO } from "./types";

interface PermissionsMatrixProps {
  roles: RoleDTO[];
  permissions: PermissionDTO[];
}

const CATEGORY_LABEL_KEYS = {
  user: "roles.matrix.categories.user",
  system: "roles.matrix.categories.system",
} as const;

interface PermissionGroup {
  category: string;
  items: PermissionDTO[];
}

function groupByCategory(permissions: PermissionDTO[]): PermissionGroup[] {
  const groups: PermissionGroup[] = [];
  for (const permission of permissions) {
    const group = groups.find((candidate) => candidate.category === permission.category);
    if (group === undefined) {
      groups.push({ category: permission.category, items: [permission] });
    } else {
      group.items.push(permission);
    }
  }

  return groups;
}

/**
 * @param props - `roles` are the columns of the matrix; `permissions` are the catalogue rows
 * grouped by category.
 * @returns The permission matrix of the design: one column per role, rows grouped by
 * permission category, and a screen-reader labelled check on every permission a role holds.
 */
export function PermissionsMatrix({ roles, permissions }: PermissionsMatrixProps) {
  const { t } = useTranslation("rbac");
  const groups = groupByCategory(permissions);

  return (
    <Card className="border-panel-border bg-panel text-panel-foreground">
      <CardContent className="flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            {t("roles.matrix.title")}
          </h2>
          <code className="font-mono text-xs text-muted-foreground">
            {t("roles.matrix.endpoint")}
          </code>
        </div>
        <Table aria-label={t("roles.matrix.title")}>
          <TableHeader>
            <TableRow>
              <TableHead className="uppercase">{t("roles.matrix.permission")}</TableHead>
              {roles.map((role) => (
                <TableHead key={role._id} className="text-center font-mono">
                  {role.name}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {groups.map((group) => {
              const labelKey =
                group.category === "user" || group.category === "system"
                  ? CATEGORY_LABEL_KEYS[group.category]
                  : null;

              return (
                <Fragment key={group.category}>
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={roles.length + 1} className="py-2">
                      <span className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
                        {labelKey === null ? group.category : t(labelKey)}
                      </span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        {t("roles.matrix.groupCount", { count: group.items.length })}
                      </span>
                    </TableCell>
                  </TableRow>
                  {group.items.map((permission) => (
                    <TableRow key={permission.name}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-mono text-xs">{permission.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {permission.description}
                          </span>
                        </div>
                      </TableCell>
                      {roles.map((role) => {
                        const granted =
                          role.permissionIds.includes("*") ||
                          role.permissionIds.includes(permission.name);

                        return (
                          <TableCell key={role._id} className="text-center">
                            {granted ? (
                              <>
                                <span
                                  aria-hidden="true"
                                  className="inline-flex h-5 w-5 items-center justify-center rounded-[5px] bg-primary text-[0.65rem] font-bold leading-none text-primary-foreground"
                                >
                                  ✓
                                </span>
                                <span className="sr-only">{t("roles.matrix.granted")}</span>
                              </>
                            ) : null}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
