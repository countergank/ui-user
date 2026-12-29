import { RequireSection } from "@/features/console/require-section";

import { AuditLogsPage } from "@/features/audit/audit-logs-page";

export function Component() {
  return (
    <RequireSection>
      <AuditLogsPage />
    </RequireSection>
  );
}
