import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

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
import { isForbiddenError } from "@/features/authorization/forbidden";
import { AppError, isNetworkFailure } from "@/lib/errors";
import { resolveApiErrorPresentation } from "@/lib/errors/resolve";

import { useResetUserTwoFactor } from "../hooks/use-reset-user-two-factor";
import type { UserDTO } from "../types";

const INVALID_CREDENTIALS_CODE = "UA-AUTH-002";
const NO_ACTIVE_FACTOR_CODE = "UA-AUTH-012";
const SELF_TARGET_CODE = "UA-AUTH-016";
const PASSWORD_INPUT_ID = "remove-two-factor-password";
const PASSWORD_HINT_ID = "remove-two-factor-password-hint";
const PASSWORD_REQUIRED_ID = "remove-two-factor-password-required";

interface RemoveTwoFactorDialogProps {
  user: UserDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * @param user - the targeted user, or `null` while nothing is targeted; the copy interpolates
 * the user's full name, and no content is mounted without one.
 * @returns The administrative second-factor removal (155 S2, S3): explains that the TOTP secret
 * and the recovery codes are erased and that the API mails the affected user a notice, demands
 * the acting administrator's own password, and keeps a rejected attempt in the dialog with its
 * own copy (155 S6), because the shared catalog speaks about the sign-in form or about a pending
 * enrollment.
 */
export function RemoveTwoFactorDialog({ user, open, onOpenChange }: RemoveTwoFactorDialogProps) {
  if (user === null) {
    return null;
  }

  return <RemoveTwoFactorContent user={user} open={open} onOpenChange={onOpenChange} />;
}

interface RemoveTwoFactorContentProps {
  user: UserDTO;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * @returns The dialog body, which owns two intentionally different closes: `dismiss`, the
 * user-initiated path, refuses to close while the DELETE is in flight and clears the typed
 * password, while `closeAfterRemoval` runs once the mutation settled and only closes.
 */
function RemoveTwoFactorContent({ user, open, onOpenChange }: RemoveTwoFactorContentProps) {
  const { t } = useTranslation("users");
  const { t: tCommon } = useTranslation();
  const remove = useResetUserTwoFactor();
  const [password, setPassword] = useState("");

  const describeError = (error: unknown): string => {
    if (error instanceof AppError) {
      if (isForbiddenError(error)) {
        return t("twoFactorReset.errors.permission");
      }

      switch (error.code) {
        case INVALID_CREDENTIALS_CODE:
          return t("twoFactorReset.errors.passwordInvalid");
        case NO_ACTIVE_FACTOR_CODE:
          return t("twoFactorReset.notActive");
        case SELF_TARGET_CODE:
          return t("twoFactorReset.errors.selfTarget");
        default:
          break;
      }

      if (isNetworkFailure(error)) {
        return t("twoFactorReset.errors.network");
      }
    }

    return tCommon(resolveApiErrorPresentation(error).messageKey);
  };

  const closeAfterRemoval = () => {
    setPassword("");
    onOpenChange(false);
  };

  const dismiss = (next: boolean) => {
    if (!next) {
      if (remove.isPending) {
        return;
      }
      setPassword("");
      remove.reset();
    }
    onOpenChange(next);
  };

  const confirm = () => {
    if (password === "" || remove.isPending) {
      return;
    }

    remove.mutate(
      { id: user.id, adminPassword: password },
      {
        onSuccess: () => {
          toast.success(t("twoFactorReset.success", { name: `${user.name} ${user.lastName}` }));
          closeAfterRemoval();
        },
      },
    );
  };

  const errorMessage = remove.error === null ? null : describeError(remove.error);

  return (
    <Dialog open={open} onOpenChange={dismiss}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("twoFactorReset.title")}</DialogTitle>
          <DialogDescription>
            {t("twoFactorReset.description", { name: `${user.name} ${user.lastName}` })}
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="flex flex-col gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            confirm();
          }}
        >
          <label className="text-sm font-medium" htmlFor={PASSWORD_INPUT_ID}>
            {t("twoFactorReset.passwordLabel")}
          </label>
          <Input
            id={PASSWORD_INPUT_ID}
            type="password"
            autoComplete="current-password"
            aria-describedby={
              password === "" ? `${PASSWORD_HINT_ID} ${PASSWORD_REQUIRED_ID}` : PASSWORD_HINT_ID
            }
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
            }}
          />
          <p id={PASSWORD_HINT_ID} className="text-xs text-panel-subtle">
            {t("twoFactorReset.passwordHint")}
          </p>
          {password === "" ? (
            <p id={PASSWORD_REQUIRED_ID} className="text-xs text-destructive">
              {t("twoFactorReset.passwordRequired")}
            </p>
          ) : null}
          {errorMessage === null ? null : (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage}
            </p>
          )}
          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              disabled={remove.isPending}
              onClick={() => {
                dismiss(false);
              }}
            >
              {t("twoFactorReset.cancel")}
            </Button>
            <Button type="submit" disabled={remove.isPending || password === ""}>
              {remove.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
              {remove.isPending ? t("twoFactorReset.removing") : t("twoFactorReset.confirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
