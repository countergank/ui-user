import { RequireSection } from "@/features/console/require-section";

import { AuditLogsPage } from "@/features/audit/audit-logs-page";

/**
 * @returns The console route that mounts the audit viewer: the audit-log API lives at
 * `/admin/audit-logs` while this console page is served at `/app/audit`, and `RequireSection`
 * keeps it behind `audit:read`.
 */
export function Component() {
  return (
    <RequireSection>
      <AuditLogsPage />
    </RequireSection>
  );
}
