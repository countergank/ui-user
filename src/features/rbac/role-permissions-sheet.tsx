import { useTranslation } from "react-i18next";

import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import type { RoleDTO } from "./types";

interface RolePermissionsSheetProps {
  role: RoleDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * @param props - `role` carries the role whose permissions are listed; `null` closes the sheet.
 * @returns The read-only permission detail of one role.
 */
export function RolePermissionsSheet({ role, open, onOpenChange }: RolePermissionsSheetProps) {
  const { t } = useTranslation("rbac");

  return (
    <Sheet open={open && role !== null} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto sm:max-w-md">
        {role === null ? null : (
          <>
            <SheetHeader>
              <SheetTitle>{t("roles.detail.title", { role: role.name })}</SheetTitle>
              <SheetDescription>{t("roles.detail.description")}</SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-2 px-4 pb-6">
              <h3 className="font-mono text-[11px] tracking-[0.16em] text-muted-foreground">
                {t("roles.detail.permissions").toUpperCase()}
              </h3>
              {role.permissionIds.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("roles.detail.empty")}</p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {role.permissionIds.map((permission) => (
                    <li key={permission}>
                      <Badge variant="secondary" className="font-mono text-xs">
                        {permission}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
