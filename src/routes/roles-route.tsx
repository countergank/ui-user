import { RequireSection } from "@/features/console/require-section";

import { RolesPage } from "@/features/rbac/roles-page";

/**
 * @returns The console route that mounts the roles listing at `/app/roles`; `RequireSection`
 * keeps it behind `role:read` through the console navigation entry.
 */
export function Component() {
  return (
    <RequireSection>
      <RolesPage />
    </RequireSection>
  );
}
