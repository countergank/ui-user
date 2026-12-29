import type { AuditLogEntryDTO } from "./types";

/**
 * @param statusCode - the HTTP status the audited request ended with, when the log carries it.
 * @returns The tone class of the status dot, with explicit boundaries: 2xx -> "bg-success",
 * 3xx -> "bg-info", 4xx -> "bg-warning", 5xx -> "bg-destructive", and anything else (1xx,
 * null, undefined) -> "bg-accent-foreground".
 */
export function auditStatusTone(statusCode: number | null | undefined): string {
  if (statusCode === null || statusCode === undefined) {
    return "bg-accent-foreground";
  }
  if (statusCode >= 200 && statusCode < 300) {
    return "bg-success";
  }
  if (statusCode >= 300 && statusCode < 400) {
    return "bg-info";
  }
  if (statusCode >= 400 && statusCode < 500) {
    return "bg-warning";
  }
  if (statusCode >= 500 && statusCode < 600) {
    return "bg-destructive";
  }

  return "bg-accent-foreground";
}

/**
 * @param value - the ISO `createdAt` of the audit entry.
 * @param language - the active language tag for `Intl.DateTimeFormat`.
 * @returns The localized date and time of the entry, so the viewer's table does not need a date
 * library.
 */
export function formatAuditDate(value: string, language: string): string {
  return new Intl.DateTimeFormat(language, { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(value),
  );
}

/**
 * @param value - the ISO `createdAt` of the audit entry.
 * @param language - the active language tag for `Intl.RelativeTimeFormat`.
 * @returns The short relative age of the entry: minutes under an hour, hours under a day, then
 * days.
 */
export function formatAuditTime(value: string, language: string): string {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60000);
  const relative = new Intl.RelativeTimeFormat(language, { numeric: "auto", style: "short" });

  if (Math.abs(minutes) < 60) {
    return relative.format(-minutes, "minute");
  }

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) {
    return relative.format(-hours, "hour");
  }

  return relative.format(-Math.round(hours / 24), "day");
}

/**
 * @param entry - the audit fields the cards render.
 * @returns `resource · statusCode · durationms`, skipping whichever parts the entry does not
 * carry: both numbers are optional in the contract.
 */
export function auditEntryMeta(
  entry: Pick<AuditLogEntryDTO, "resource" | "statusCode" | "duration">,
): string {
  const parts = [entry.resource];

  if (entry.statusCode !== null && entry.statusCode !== undefined) {
    parts.push(String(entry.statusCode));
  }
  if (entry.duration !== null && entry.duration !== undefined) {
    parts.push(`${String(entry.duration)}ms`);
  }

  return parts.join(" · ");
}
