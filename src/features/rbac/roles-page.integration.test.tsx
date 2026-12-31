import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse, delay } from "msw";
import { setupServer } from "msw/node";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router-dom";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import { i18n } from "@/lib/i18n";
import { initialSessionState, sessionStore } from "@/lib/session/session-store";

import { RolesPage } from "./roles-page";

const ROLES_URL = "https://test.invalid/roles";
const PERMISSIONS_URL = "https://test.invalid/permissions";

const t = i18n.getFixedT(null, "rbac");
const tCommon = i18n.getFixedT(null, "common");

const ROLES = [
  {
    _id: "r1",
    name: "admin",
    description: "Administrator with full access",
    permissionIds: ["*"],
    isSystem: true,
    isDefault: false,
  },
  {
    _id: "r2",
    name: "user",
    description: "Standard user with basic permissions",
    permissionIds: ["user:read", "user:update"],
    isSystem: true,
    isDefault: true,
  },
  {
    _id: "r3",
    name: "auditor",
    description: "Read-only auditor",
    permissionIds: ["audit:read"],
    isSystem: false,
    isDefault: false,
  },
];

const PERMISSIONS = [
  { name: "user:create", description: "Create users", category: "user" },
  { name: "user:read", description: "Read users", category: "user" },
  { name: "user:update", description: "Update users", category: "user" },
  { name: "audit:read", description: "Read the audit trail", category: "system" },
];

let rolesPayload: typeof ROLES = ROLES;
let permissionsPayload: typeof PERMISSIONS = PERMISSIONS;
let rolesRequests = 0;
let failFirstRolesRequest = false;
let failPermissions = false;

const server = setupServer(
  http.get(ROLES_URL, () => {
    rolesRequests += 1;
    if (failFirstRolesRequest && rolesRequests === 1) {
      return HttpResponse.json({ message: "boom" }, { status: 500 });
    }

    return HttpResponse.json({
      data: rolesPayload,
      total: rolesPayload.length,
      page: 1,
      limit: 100,
      totalPages: 1,
    });
  }),
  http.get(PERMISSIONS_URL, () => {
    if (failPermissions) {
      return HttpResponse.json({ message: "boom" }, { status: 500 });
    }

    return HttpResponse.json({
      data: permissionsPayload,
      total: permissionsPayload.length,
      page: 1,
      limit: 100,
      totalPages: 1,
    });
  }),
);

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

beforeEach(() => {
  rolesPayload = ROLES;
  permissionsPayload = PERMISSIONS;
  rolesRequests = 0;
  failFirstRolesRequest = false;
  failPermissions = false;
  sessionStore.setState(initialSessionState);
  sessionStore.getState().startSession({
    user: {
      id: "u1",
      email: "ada@example.com",
      userName: "ada",
      name: "Ada",
      lastName: "Lovelace",
    },
    accessToken: "access-1",
    refreshToken: "refresh-1",
  });
});

afterEach(() => {
  server.resetHandlers();
  sessionStore.setState(initialSessionState);
});

afterAll(() => {
  server.close();
});

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  const { container } = render(
    <QueryClientProvider client={client}>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={["/app/roles"]}>
          <RolesPage />
        </MemoryRouter>
      </I18nextProvider>
    </QueryClientProvider>,
  );

  return { container, client };
}

function matrixRow(permission: string): HTMLElement {
  const row = screen.getByText(permission).closest("tr");
  if (row === null) {
    throw new Error(`no matrix row contains the permission ${permission}`);
  }

  return row;
}

describe("roles page — design header (S17, S18)", () => {
  it("renders the title and the subtitle with the computed totals", async () => {
    renderPage();

    expect(screen.getByRole("heading", { level: 1, name: t("roles.title") })).toBeVisible();
    expect(
      await screen.findByText(
        t("roles.subtitle", { permissions: 4, categories: 2, systemRoles: 2 }),
      ),
    ).toBeVisible();
  });
});

describe("roles page — role cards (S19, S22)", () => {
  it("renders one card per role with its pills, assigned permissions and pending members", async () => {
    renderPage();

    const admin = await screen.findByTestId("role-card-admin");
    expect(within(admin).getByText("Administrator with full access")).toBeVisible();
    expect(within(admin).getByText(t("roles.badges.system"))).toBeVisible();
    expect(within(admin).queryByText(t("roles.badges.default"))).toBeNull();
    expect(
      within(admin).getByText(t("roles.card.permissionsAssigned", { count: 4 })),
    ).toBeVisible();
    expect(within(admin).getByText(t("roles.card.membersPending"))).toBeVisible();

    const user = screen.getByTestId("role-card-user");
    expect(within(user).getByText("Standard user with basic permissions")).toBeVisible();
    expect(within(user).getByText(t("roles.badges.system"))).toBeVisible();
    expect(within(user).getByText(t("roles.badges.default"))).toBeVisible();
    expect(within(user).getByText(t("roles.card.permissionsAssigned", { count: 2 }))).toBeVisible();

    const auditor = screen.getByTestId("role-card-auditor");
    expect(within(auditor).getByText("Read-only auditor")).toBeVisible();
    expect(within(auditor).queryByText(t("roles.badges.system"))).toBeNull();
    expect(within(auditor).queryByText(t("roles.badges.default"))).toBeNull();
    expect(
      within(auditor).getByText(t("roles.card.permissionsAssigned", { count: 1 })),
    ).toBeVisible();

    expect(screen.getAllByText(t("roles.card.membersPending"))).toHaveLength(3);
  });

  it("renders no create or edit actions", async () => {
    renderPage();

    await screen.findByTestId("role-card-admin");

    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("roles page — permission matrix (S20, S21, S23)", () => {
  it("groups the matrix by category with the role columns and the group counts", async () => {
    renderPage();

    const table = await screen.findByRole("table", { name: t("roles.matrix.title") });
    expect(screen.getByRole("heading", { level: 2, name: t("roles.matrix.title") })).toBeVisible();
    expect(screen.getByText(t("roles.matrix.endpoint"))).toBeVisible();

    expect(
      within(table).getByRole("columnheader", { name: t("roles.matrix.permission") }),
    ).toBeVisible();
    for (const role of ROLES) {
      expect(within(table).getByRole("columnheader", { name: role.name })).toBeVisible();
    }

    expect(within(table).getByText(t("roles.matrix.categories.user"))).toBeVisible();
    expect(within(table).getByText(t("roles.matrix.groupCount", { count: 3 }))).toBeVisible();
    expect(within(table).getByText(t("roles.matrix.categories.system"))).toBeVisible();
    expect(within(table).getByText(t("roles.matrix.groupCount", { count: 1 }))).toBeVisible();

    expect(within(table).getByText("user:create")).toBeVisible();
    expect(within(table).getByText("Create users")).toBeVisible();
  });

  it("marks the permissions each role holds, expanding the wildcard role to every row", async () => {
    renderPage();
    await screen.findByRole("table", { name: t("roles.matrix.title") });

    const createUser = matrixRow("user:create");
    expect(within(createUser).getAllByText(t("roles.matrix.granted"))).toHaveLength(1);

    const readUser = matrixRow("user:read");
    expect(within(readUser).getAllByText(t("roles.matrix.granted"))).toHaveLength(2);

    const updateUser = matrixRow("user:update");
    expect(within(updateUser).getAllByText(t("roles.matrix.granted"))).toHaveLength(2);

    const readAudit = matrixRow("audit:read");
    expect(within(readAudit).getAllByText(t("roles.matrix.granted"))).toHaveLength(2);
    expect(within(readAudit).getAllByText("✓")).toHaveLength(2);
  });
});

describe("roles page — states (S6)", () => {
  it("shows the empty state when the API returns no roles", async () => {
    rolesPayload = [];
    renderPage();

    expect(await screen.findByText(t("roles.empty"))).toBeVisible();
    expect(screen.queryByTestId("role-card-admin")).toBeNull();
    expect(screen.queryByRole("table", { name: t("roles.matrix.title") })).toBeNull();
  });

  it("shows the error view when the roles request fails and recovers on retry", async () => {
    failFirstRolesRequest = true;
    const user = userEvent.setup();
    renderPage();

    const alert = await screen.findByRole("alert");
    expect(alert).toBeVisible();

    await user.click(within(alert).getByRole("button", { name: tCommon("error.retry") }));

    expect(await screen.findByTestId("role-card-admin")).toBeVisible();
    expect(rolesRequests).toBe(2);
  });

  it("keeps the cards when the permissions request fails and retries the matrix", async () => {
    failPermissions = true;
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByTestId("role-card-user")).toBeVisible();

    const alert = await screen.findByRole("alert");

    failPermissions = false;
    await user.click(within(alert).getByRole("button", { name: tCommon("error.retry") }));

    expect(await screen.findByRole("table", { name: t("roles.matrix.title") })).toBeVisible();
  });

  it("shows the loading skeletons while the roles are in flight", async () => {
    server.use(
      http.get(ROLES_URL, async () => {
        await delay(50);

        return HttpResponse.json({
          data: ROLES,
          total: ROLES.length,
          page: 1,
          limit: 100,
          totalPages: 1,
        });
      }),
    );
    renderPage();

    expect(screen.getByTestId("roles-loading")).toBeVisible();
    expect(await screen.findByTestId("role-card-admin")).toBeVisible();
  });

  it("shows the matrix skeleton while the permissions catalogue is in flight", async () => {
    server.use(
      http.get(PERMISSIONS_URL, async () => {
        await delay(50);

        return HttpResponse.json({
          data: PERMISSIONS,
          total: PERMISSIONS.length,
          page: 1,
          limit: 100,
          totalPages: 1,
        });
      }),
    );
    renderPage();

    expect(await screen.findByTestId("role-card-admin")).toBeVisible();
    expect(screen.getByTestId("matrix-loading")).toBeVisible();

    expect(await screen.findByRole("table", { name: t("roles.matrix.title") })).toBeVisible();
  });
});

describe("roles page — accessibility (S11)", () => {
  it("has no axe violations once the screen is rendered", async () => {
    const { container } = renderPage();

    await screen.findByRole("table", { name: t("roles.matrix.title") });

    expect(await axe(container)).toHaveNoViolations();
  });

  it("has no axe violations in the empty state", async () => {
    rolesPayload = [];
    const { container } = renderPage();

    await screen.findByText(t("roles.empty"));

    expect(await axe(container)).toHaveNoViolations();
  });
});
