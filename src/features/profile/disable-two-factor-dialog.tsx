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
import { AppError } from "@/lib/errors";
import { resolveApiErrorPresentation } from "@/lib/errors/resolve";

import { useDisableTwoFactor } from "./hooks/use-profile";

const INVALID_CREDENTIALS_CODE = "UA-AUTH-002";

export interface DisableTwoFactorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDisabled: () => void;
}

/**
 * @param open - whether the confirmation dialog is visible.
 * @param onOpenChange - controls visibility from the shell; closing also resets both fields.
 * @param onDisabled - called once the backend turned the second factor off; the dialog closes
 * itself and the caller renders the inactive state with the notice that the API emailed the user.
 * @returns The disable confirmation: warns that the second factor, its secret and every
 * recovery code are purged and that only a fresh enrollment brings them back, and demands the
 * two identity proofs the endpoint expects, the current password and a live TOTP or recovery
 * code. A rejected `UA-AUTH-002` stays in the dialog with its own copy, because the catalog
 * message for that code speaks about the sign-in form's email and password.
 */
export function DisableTwoFactorDialog({
  open,
  onOpenChange,
  onDisabled,
}: DisableTwoFactorDialogProps) {
  const { t } = useTranslation("profile");
  const { t: tCommon } = useTranslation();
  const disable = useDisableTwoFactor();
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [missing, setMissing] = useState({ password: false, code: false });

  const changeOpen = (next: boolean) => {
    if (!next) {
      setPassword("");
      setCode("");
      setMissing({ password: false, code: false });
      disable.reset();
    }
    onOpenChange(next);
  };

  const confirm = () => {
    const required = { password: password === "", code: code.trim() === "" };
    setMissing(required);
    if (required.password || required.code) {
      return;
    }
    if (disable.isPending) {
      return;
    }

    disable.mutate(
      { currentPassword: password, code: code.trim() },
      {
        onSuccess: () => {
          onOpenChange(false);
          setPassword("");
          setCode("");
          onDisabled();
        },
      },
    );
  };

  const errorMessage =
    disable.error === null
      ? null
      : disable.error instanceof AppError && disable.error.code === INVALID_CREDENTIALS_CODE
        ? t("twoFactor.disable.errors.passwordInvalid")
        : tCommon(resolveApiErrorPresentation(disable.error).messageKey);

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("twoFactor.disable.title")}</DialogTitle>
          <DialogDescription>{t("twoFactor.disable.description")}</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="flex flex-col gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            confirm();
          }}
        >
          <label className="text-sm font-medium" htmlFor="disable-two-factor-password">
            {t("twoFactor.disable.passwordLabel")}
          </label>
          <Input
            id="disable-two-factor-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
            }}
          />
          {missing.password ? (
            <p role="alert" className="text-sm text-destructive">
              {t("twoFactor.disable.passwordRequired")}
            </p>
          ) : null}
          <label className="mt-2 text-sm font-medium" htmlFor="disable-two-factor-code">
            {t("twoFactor.disable.codeLabel")}
          </label>
          <Input
            id="disable-two-factor-code"
            autoComplete="one-time-code"
            className="font-mono"
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
            }}
          />
          <p className="text-sm text-muted-foreground">{t("twoFactor.disable.codeHint")}</p>
          {missing.code ? (
            <p role="alert" className="text-sm text-destructive">
              {t("twoFactor.disable.codeRequired")}
            </p>
          ) : null}
          {errorMessage === null ? null : (
            <p
              role="alert"
              data-testid="disable-two-factor-error"
              className="text-sm text-destructive"
            >
              {errorMessage}
            </p>
          )}
          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              disabled={disable.isPending}
              onClick={() => {
                changeOpen(false);
              }}
            >
              {t("twoFactor.disable.cancel")}
            </Button>
            <Button type="submit" disabled={disable.isPending} aria-busy={disable.isPending}>
              {disable.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
              {disable.isPending
                ? t("twoFactor.disable.disabling")
                : t("twoFactor.disable.confirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
