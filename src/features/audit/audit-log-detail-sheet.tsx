import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import { formatAuditDate } from "./format";
import type { AuditLogEntryDTO } from "./types";

/**
 * How long the copy action keeps its `copied`/`failed` label before returning to idle; the tests
 * advance their timers by this constant instead of a hard-coded number.
 */
export const COPY_REVERT_MS = 2000;

interface AuditLogDetailSheetProps {
  entry: AuditLogEntryDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatJson(value: unknown): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  return JSON.stringify(value, null, 2);
}

function DetailField({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs uppercase tracking-wide text-muted-foreground">{label}</span>
      <p className="text-sm break-all">{value ?? "—"}</p>
    </div>
  );
}

function DetailJsonField({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs uppercase tracking-wide text-muted-foreground">{label}</span>
      {value === null ? (
        <p className="text-sm">—</p>
      ) : (
        <pre className="overflow-x-auto whitespace-pre-wrap rounded-md border bg-canvas p-3 font-mono text-xs">
          {value}
        </pre>
      )}
    </div>
  );
}

/**
 * @param props - `entry` carries the audit record to show; `null` closes the sheet.
 * @returns The read-only detail of one audit entry: every DTO field, the business context and
 * metadata as formatted JSON, and the `correlationId` with a copy action.
 */
export function AuditLogDetailSheet({ entry, open, onOpenChange }: AuditLogDetailSheetProps) {
  const { t, i18n: i18nInstance } = useTranslation("ops");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const revertTimer = useRef<number | null>(null);
  const mounted = useRef(true);

  useEffect(
    () => () => {
      mounted.current = false;
      if (revertTimer.current !== null) {
        window.clearTimeout(revertTimer.current);
      }
    },
    [],
  );

  function revertCopyStateLater(): void {
    if (revertTimer.current !== null) {
      window.clearTimeout(revertTimer.current);
    }
    revertTimer.current = window.setTimeout(() => {
      if (mounted.current) {
        setCopyState("idle");
      }
    }, COPY_REVERT_MS);
  }

  function handleCopy(): void {
    if (entry?.correlationId === null || entry?.correlationId === undefined) {
      return;
    }
    const correlationId = entry.correlationId;
    const clipboard = navigator.clipboard as
      | { writeText?: (text: string) => Promise<void> }
      | undefined;

    if (clipboard?.writeText === undefined) {
      setCopyState("failed");
      revertCopyStateLater();
      return;
    }

    clipboard.writeText(correlationId).then(
      () => {
        if (!mounted.current) {
          return;
        }
        setCopyState("copied");
        revertCopyStateLater();
      },
      () => {
        if (!mounted.current) {
          return;
        }
        setCopyState("failed");
        revertCopyStateLater();
      },
    );
  }

  return (
    <Sheet open={open && entry !== null} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{t("audit.detail.title")}</SheetTitle>
          <SheetDescription>{t("audit.detail.description")}</SheetDescription>
        </SheetHeader>
        {entry === null ? null : (
          <div className="flex flex-col gap-4 px-4 pb-6">
            <DetailField
              label={t("audit.detail.date")}
              value={formatAuditDate(entry.createdAt, i18nInstance.language)}
            />
            <DetailField label={t("audit.detail.action")} value={entry.action} />
            <DetailField label={t("audit.detail.resource")} value={entry.resource} />
            <DetailField label={t("audit.detail.resourceId")} value={entry.resourceId ?? null} />
            <DetailField label={t("audit.detail.user")} value={entry.userId ?? null} />
            <DetailField label={t("audit.detail.ip")} value={entry.ipAddress ?? null} />
            <DetailField label={t("audit.detail.userAgent")} value={entry.userAgent ?? null} />
            <DetailField label={t("audit.detail.method")} value={entry.httpMethod ?? null} />
            <DetailField label={t("audit.detail.endpoint")} value={entry.endpoint ?? null} />
            <DetailField
              label={t("audit.detail.status")}
              value={
                entry.statusCode === null || entry.statusCode === undefined
                  ? null
                  : String(entry.statusCode)
              }
            />
            <DetailField
              label={t("audit.detail.duration")}
              value={
                entry.duration === null || entry.duration === undefined
                  ? null
                  : `${String(entry.duration)}ms`
              }
            />
            <DetailJsonField
              label={t("audit.detail.businessContext")}
              value={formatJson(entry.businessContext)}
            />
            <DetailJsonField
              label={t("audit.detail.metadata")}
              value={formatJson(entry.metadata)}
            />
            <div className="flex flex-col gap-1">
              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                {t("audit.detail.correlationId")}
              </span>
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="font-mono break-all">{entry.correlationId ?? "—"}</span>
                {entry.correlationId === null || entry.correlationId === undefined ? null : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-xs"
                    onClick={handleCopy}
                  >
                    {copyState === "copied"
                      ? t("audit.detail.copied")
                      : copyState === "failed"
                        ? t("audit.detail.copyFailed")
                        : t("audit.detail.copy")}
                  </Button>
                )}
              </p>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
