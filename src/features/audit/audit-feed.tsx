import { auditEntryMeta, auditStatusTone, formatAuditTime } from "./format";
import type { AuditLogEntryDTO } from "./types";

export type AuditFeedState = "forbidden" | "loading" | "error" | "empty" | "ready";

export interface AuditFeedStateInput {
  canRead: boolean;
  permissionsLoading: boolean;
  isPending: boolean;
  isError: boolean;
  isForbidden: boolean;
  count: number;
}

/**
 * @param input - the permission and query facts of one audit card: `permissionsLoading` while the
 * session's permissions are unresolved, `canRead` and `isForbidden` for the `audit:read` gate,
 * `isPending` and `isError` for the audit query, and `count` for its loaded entries.
 * @returns The single state both audit cards render, resolved in order: permissions still
 * loading -> "loading", no `audit:read` or a forbidden response -> "forbidden", the audit query in
 * flight -> "loading", a failed query -> "error", zero loaded entries -> "empty", otherwise
 * "ready".
 */
export function auditFeedStateOf(input: AuditFeedStateInput): AuditFeedState {
  if (input.permissionsLoading) {
    return "loading";
  }
  if (!input.canRead || input.isForbidden) {
    return "forbidden";
  }
  if (input.isPending) {
    return "loading";
  }
  if (input.isError) {
    return "error";
  }
  if (input.count === 0) {
    return "empty";
  }

  return "ready";
}

/**
 * @param entries - the audit entries of the slice, newest first.
 * @param language - the active language tag for the relative row time.
 * @returns The entry rows both audit cards render, so their rendering cannot drift: a status tone
 * dot, the action in mono, the entry meta and the relative time.
 */
export function AuditEntryList({
  entries,
  language,
}: {
  entries: AuditLogEntryDTO[];
  language: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      {entries.map((entry) => (
        <div key={entry.id} className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${auditStatusTone(entry.statusCode)}`}
          />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-mono text-xs">{entry.action}</span>
            <span className="truncate text-[11px] text-muted-foreground">
              {auditEntryMeta(entry)}
            </span>
          </span>
          <span className="shrink-0 text-[11px] text-muted-foreground">
            {formatAuditTime(entry.createdAt, language)}
          </span>
        </div>
      ))}
    </div>
  );
}
