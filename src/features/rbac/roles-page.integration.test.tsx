import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router-dom";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import { permissionsQueryKey } from "@/features/authorization/hooks/use-permissions";
import { i18n } from "@/lib/i18n";
import { initialSessionState, sessionStore } from "@/lib/session/session-store";

import { RolesPage } from "./roles-page";

const ROLES_URL = "https://test.invalid/roles";

const t = i18n.getFixedT(null, "rbac");

const ROLES = [
  {
    _id: "r1",
    name: "admin",
    description: "Full access",
    permissionIds: ["*"],
    isSystem: true,
    isDefault: false,
  },
  {
    _id: "r2",
    name: "user",
    description: "Standard user",
    permissionIds: ["user:read", "user:update"],
    isSystem: true,
    isDefault: true,
  },
  {
    _id: "r3",
    name: "auditor",
    description: "Reads the audit trail",
    permissionIds: ["audit:read"],
    isSystem: false,
    isDefault: false,
  },
];

let rolesPayload: typeof ROLES = [];
let rolesRequests = 0;
let failFirst = false;

const server = setupServer(
  http.get(ROLES_URL, () => {
    rolesRequests += 1;
    if (failFirst && rolesRequests === 1) {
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
);

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

beforeEach(() => {
  rolesPayload = ROLES;
  rolesRequests = 0;
  failFirst = false;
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
  client.setQueryData(permissionsQueryKey, {
    id: "u1",
    name: "Ada",
    lastName: "Lovelace",
    email: "ada@example.com",
    role: "admin",
    permissions: ["role:read"],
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

async function roleRow(name: string): Promise<HTMLElement> {
  const cell = await screen.findByRole("cell", { name });

  const row = cell.closest("tr");
  if (row === null) {
    throw new Error(`no row contains the role ${name}`);
  }

  return row;
}

describe("roles page — table (S2, S4, S7, S8)", () => {
  it("renders the page header and the six columns of the roles table", async () => {
    renderPage();

    expect(screen.getByRole("heading", { level: 1, name: t("roles.title") })).toBeVisible();
    await screen.findByRole("cell", { name: "admin" });

    const table = screen.getByRole("table", { name: t("roles.title") });
    const headers = within(table)
      .getAllByRole("columnheader")
      .map((header) => header.textContent.toLowerCase());

    expect(headers).toEqual([
      t("roles.columns.name").toLowerCase(),
      t("roles.columns.description").toLowerCase(),
      t("roles.columns.system").toLowerCase(),
      t("roles.columns.default").toLowerCase(),
      t("roles.columns.permissions").toLowerCase(),
      t("roles.columns.actions").toLowerCase(),
    ]);
  });

  it("shows every role with its metadata and the permission count", async () => {
    renderPage();

    const admin = await roleRow("admin");
    expect(within(admin).getByText("Full access")).toBeVisible();
    expect(within(admin).getByText(t("roles.badges.system"))).toBeVisible();
    expect(within(admin).getByText("1")).toBeVisible();

    const user = await roleRow("user");
    expect(within(user).getByText("Standard user")).toBeVisible();
    expect(within(user).getByText(t("roles.badges.system"))).toBeVisible();
    expect(within(user).getByText(t("roles.badges.default"))).toBeVisible();
    expect(within(user).getByText("2")).toBeVisible();

    const auditor = await roleRow("auditor");
    expect(within(auditor).getByText("Reads the audit trail")).toBeVisible();

    expect(rolesRequests).toBe(1);
  });

  it("marks only the roles that are system and default with their badges", async () => {
    renderPage();

    const admin = await roleRow("admin");
    expect(within(admin).queryByText(t("roles.badges.default"))).toBeNull();

    const auditor = await roleRow("auditor");
    expect(within(auditor).queryByText(t("roles.badges.system"))).toBeNull();
    expect(within(auditor).queryByText(t("roles.badges.default"))).toBeNull();
  });

  it("shows the empty state when the API returns no roles", async () => {
    rolesPayload = [];
    renderPage();

    expect(await screen.findByText(t("roles.empty"))).toBeVisible();
    expect(screen.queryByRole("cell", { name: "admin" })).toBeNull();
  });

  it("shows the error view when the request fails and recovers on retry", async () => {
    failFirst = true;
    const user = userEvent.setup();
    renderPage();

    const alert = await screen.findByRole("alert");
    expect(alert).toBeVisible();

    await user.click(within(alert).getByRole("button", { name: i18n.t("error.retry") }));

    expect(await screen.findByRole("cell", { name: "admin" })).toBeVisible();
    expect(rolesRequests).toBe(2);
  });
});

describe("roles page — permission detail (S3, S5, S9)", () => {
  it("lists the permissions of the role in a sheet and closes it again", async () => {
    const user = userEvent.setup();
    renderPage();

    const userRow = await roleRow("user");
    const viewButton = within(userRow).getByRole("button", {
      name: t("roles.actions.viewRole", { role: "user" }),
    });

    await user.click(viewButton);

    const sheet = await screen.findByRole("dialog");
    expect(within(sheet).getByText("user:read")).toBeVisible();
    expect(within(sheet).getByText("user:update")).toBeVisible();
    expect(within(sheet).queryByText("audit:read")).toBeNull();

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("opens the detail of a different role on every action", async () => {
    const user = userEvent.setup();
    renderPage();

    const auditorRow = await roleRow("auditor");
    await user.click(
      within(auditorRow).getByRole("button", {
        name: t("roles.actions.viewRole", { role: "auditor" }),
      }),
    );

    const sheet = await screen.findByRole("dialog");
    expect(within(sheet).getByText("audit:read")).toBeVisible();
    expect(within(sheet).queryByText("user:read")).toBeNull();
  });
});

describe("roles page — accessibility (S11)", () => {
  it("has no axe violations once the rows are rendered", async () => {
    const { container } = renderPage();

    await screen.findByRole("cell", { name: "admin" });

    expect(await axe(container)).toHaveNoViolations();
  });

  it("has no axe violations with the permission sheet open", async () => {
    const user = userEvent.setup();
    const { container } = renderPage();

    const admin = await roleRow("admin");
    await user.click(
      within(admin).getByRole("button", {
        name: t("roles.actions.viewRole", { role: "admin" }),
      }),
    );
    await screen.findByRole("dialog");

    expect(await axe(container)).toHaveNoViolations();
  });
});
