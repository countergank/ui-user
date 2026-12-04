import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { resolveApiErrorPresentation } from "@/lib/errors/resolve";

import { useRegenerateRecoveryCodes } from "./hooks/use-profile";

export interface RegenerateRecoveryCodesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRegenerated: (codes: string[]) => void;
}

/**
 * @param open - whether the confirmation dialog is visible.
 * @param onOpenChange - controls visibility from the shell; closing also resets the
 * password field.
 * @param onRegenerated - receives the fresh single-use code set on success; the dialog
 * closes itself and the caller renders the one-time view with the new codes.
 * @returns The regeneration confirmation: warns that every previous code stops working
 * immediately, requires the current password so a stolen bearer token cannot mint new
 * codes, and stays open with the catalog error when the backend rejects the attempt.
 */
export function RegenerateRecoveryCodesDialog({
  open,
  onOpenChange,
  onRegenerated,
}: RegenerateRecoveryCodesDialogProps) {
  const { t } = useTranslation("profile");
  const { t: tCommon } = useTranslation();
  const regenerate = useRegenerateRecoveryCodes();
  const [password, setPassword] = useState("");
  const [missingPassword, setMissingPassword] = useState(false);

  const changeOpen = (next: boolean) => {
    if (!next) {
      setPassword("");
      setMissingPassword(false);
      regenerate.reset();
    }
    onOpenChange(next);
  };

  const confirm = () => {
    if (password === "") {
      setMissingPassword(true);
      return;
    }
    if (regenerate.isPending) {
      return;
    }

    regenerate.mutate(password, {
      onSuccess: (codes) => {
        onOpenChange(false);
        setPassword("");
        onRegenerated(codes);
      },
    });
  };

  const errorMessage =
    regenerate.error === null
      ? null
      : tCommon(resolveApiErrorPresentation(regenerate.error).messageKey);

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("twoFactor.recovery.confirm.title")}</DialogTitle>
          <DialogDescription>{t("twoFactor.recovery.confirm.description")}</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="flex flex-col gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            confirm();
          }}
        >
          <label className="text-sm font-medium" htmlFor="regenerate-current-password">
            {t("twoFactor.recovery.confirm.passwordLabel")}
          </label>
          <Input
            id="regenerate-current-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
            }}
          />
          {missingPassword ? (
            <p role="alert" className="text-sm text-destructive">
              {t("twoFactor.recovery.confirm.passwordRequired")}
            </p>
          ) : null}
          {errorMessage === null ? null : (
            <p role="alert" data-testid="regenerate-error" className="text-sm text-destructive">
              {errorMessage}
            </p>
          )}
          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              disabled={regenerate.isPending}
              onClick={() => {
                changeOpen(false);
              }}
            >
              {t("twoFactor.recovery.confirm.cancel")}
            </Button>
            <Button type="submit" disabled={regenerate.isPending} aria-busy={regenerate.isPending}>
              {regenerate.isPending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : null}
              {regenerate.isPending
                ? t("twoFactor.recovery.regenerating")
                : t("twoFactor.recovery.confirm.action")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
