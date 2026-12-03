import { TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

type CopyState = "idle" | "copied" | "failed";

function useCopyRevert(): [CopyState, (write: Promise<void>) => void] {
  const [state, setState] = useState<CopyState>("idle");
  const revertTimer = useRef<number | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      if (revertTimer.current !== null) {
        window.clearTimeout(revertTimer.current);
      }
    };
  }, []);

  const copy = (write: Promise<void>) => {
    write
      .then(() => {
        if (mounted.current) {
          setState("copied");
        }
      })
      .catch(() => {
        if (mounted.current) {
          setState("failed");
        }
      })
      .finally(() => {
        if (revertTimer.current !== null) {
          window.clearTimeout(revertTimer.current);
        }
        revertTimer.current = window.setTimeout(() => {
          if (mounted.current) {
            setState("idle");
          }
        }, 2000);
      });
  };

  return [state, copy];
}

function RecoveryCodeRow({ code }: { code: string }) {
  const { t } = useTranslation("profile");
  const [copyState, copy] = useCopyRevert();

  const actionLabel =
    copyState === "copied"
      ? t("twoFactor.recovery.copied")
      : copyState === "failed"
        ? t("twoFactor.recovery.copyFailed")
        : t("twoFactor.recovery.copyCode");

  return (
    <li className="flex items-center gap-2 rounded-md bg-muted px-3 py-2">
      <code className="min-w-0 flex-1 font-mono text-sm">{code}</code>
      <Button
        type="button"
        variant="ghost"
        className="h-8 shrink-0 px-2 text-xs"
        aria-label={`${actionLabel} ${code}`}
        onClick={() => {
          copy(navigator.clipboard.writeText(code));
        }}
      >
        {actionLabel}
      </Button>
    </li>
  );
}

export interface RecoveryCodesViewProps {
  codes: string[];
  onConfirmed: () => void;
}

/**
 * @param codes - the single-use recovery-code set exactly as the API served it; the
 * plaintext never persists anywhere else, so closing this view after the confirmation
 * means the codes are gone for good.
 * @param onConfirmed - runs once the user has checked the saved gate and continues; the
 * caller must drop the codes from memory in response.
 * @returns The one-time recovery-codes view: the never-again warning, every code with
 * its copy action, a copy-all action and the saved-confirmation gate that unlocks
 * closing the view.
 */
export function RecoveryCodesView({ codes, onConfirmed }: RecoveryCodesViewProps) {
  const { t } = useTranslation("profile");
  const [saved, setSaved] = useState(false);
  const [copyAllState, copyAll] = useCopyRevert();

  return (
    <div className="flex flex-col gap-4" data-testid="recovery-codes-view">
      <h4 className="font-medium leading-none tracking-tight">{t("twoFactor.recovery.title")}</h4>
      <p className="flex items-start gap-1.5 text-sm font-medium text-warning">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {t("twoFactor.recovery.warning")}
      </p>
      <p className="text-sm text-muted-foreground">{t("twoFactor.recovery.description")}</p>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {codes.map((code) => (
          <RecoveryCodeRow key={code} code={code} />
        ))}
      </ul>
      <div className="flex flex-col gap-3">
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full max-w-md self-center px-4"
          onClick={() => {
            copyAll(navigator.clipboard.writeText(codes.join("\n")));
          }}
        >
          {copyAllState === "copied"
            ? t("twoFactor.recovery.copied")
            : copyAllState === "failed"
              ? t("twoFactor.recovery.copyFailed")
              : t("twoFactor.recovery.copyAll")}
        </Button>
        <label className="flex items-center gap-2 text-sm" htmlFor="recovery-codes-saved">
          <Checkbox
            id="recovery-codes-saved"
            checked={saved}
            onCheckedChange={(checked) => {
              setSaved(checked === true);
            }}
          />
          {t("twoFactor.recovery.savedLabel")}
        </label>
        <Button
          type="button"
          className="h-10 w-full max-w-md self-center px-4"
          disabled={!saved}
          onClick={() => {
            onConfirmed();
          }}
        >
          {t("twoFactor.recovery.continue")}
        </Button>
      </div>
    </div>
  );
}
