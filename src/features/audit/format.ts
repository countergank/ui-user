import type { AuditLogEntryDTO } from "./types";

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
