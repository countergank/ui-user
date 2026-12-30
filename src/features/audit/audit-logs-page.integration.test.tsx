import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import { permissionsQueryKey } from "@/features/authorization/hooks/use-permissions";
import { i18n } from "@/lib/i18n";
import { initialSessionState, sessionStore } from "@/lib/session/session-store";
import { stubNavigatorClipboard as stubClipboard } from "@/test/clipboard";

import { AuditLogsPage } from "./audit-logs-page";
import { formatAuditDate } from "./format";

const AUDIT_URL = "https://test.invalid/admin/audit-logs";
const ME_URL = "https://test.invalid/auth/me";

const tOps = i18n.getFixedT(null, "ops");
const tCommon = i18n.getFixedT(null, "common");

const ENTRY = {
  id: "a1",
  action: "user.update",
  resource: "user",
  createdAt: "2026-11-18T10:00:00.000Z",
  userId: "u1",
  statusCode: 200,
  duration: 84,
  correlationId: "corr-1",
  resourceId: "u2",
  ipAddress: "203.0.113.7",
  userAgent: "Mozilla/5.0 (Test Runner)",
  httpMethod: "PATCH",
  endpoint: "/admin/users/u2",
  businessContext: { actor: "admin" },
  metadata: { source: "console" },
};

const PAGE = { data: [ENTRY], total: 45, page: 1, limit: 20, totalPages: 3 };

let lastUrl: URL | null = null;
let requestCount = 0;
let currentPermissions: string[] = ["*"];

const server = setupServer(
  http.get(ME_URL, () =>
    HttpResponse.json({
      ...ADMIN_PROFILE,
      avatarUrl: null,
      recoveryCodesRemaining: 5,
      twoFactorEnabled: null,
      permissions: currentPermissions,
    }),
  ),
  http.get(AUDIT_URL, ({ request }) => {
    lastUrl = new URL(request.url);
    requestCount += 1;

    return HttpResponse.json(PAGE);
  }),
);

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
  Element.prototype.scrollIntoView = vi.fn();
});

beforeEach(() => {
  window.localStorage.clear();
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
  lastUrl = null;
  requestCount = 0;
});

afterAll(() => {
  server.close();
  (Element.prototype as Partial<Element>).scrollIntoView = undefined;
});

const ADMIN_PROFILE = {
  id: "u1",
  name: "Ada",
  lastName: "Lovelace",
  email: "ada@example.com",
  role: "admin",
  permissions: ["*"],
};

function RouteProbe() {
  const { search } = useLocation();

  return <p data-testid="route-search">{search}</p>;
}

function renderPage(entry = "/app/audit", permissions: string[] = ["*"]) {
  currentPermissions = permissions;
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(permissionsQueryKey, { ...ADMIN_PROFILE, permissions });

  return render(
    <QueryClientProvider client={client}>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={[entry]}>
          <AuditLogsPage />
          <RouteProbe />
        </MemoryRouter>
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

async function expectEntry() {
  expect(await screen.findByText("user.update")).toBeInTheDocument();
}

const COLUMN_KEYS = [
  "date",
  "user",
  "action",
  "resource",
  "methodEndpoint",
  "status",
  "duration",
  "ip",
] as const;

function expectColumns() {
  for (const key of COLUMN_KEYS) {
    expect(
      screen.getByRole("columnheader", { name: tOps(`audit.columns.${key}`) }),
    ).toBeInTheDocument();
  }
}

describe("audit logs page — MSW", () => {
  it("renders the eight columns, the row fields and sends the default query (S3)", async () => {
    renderPage();
    await expectEntry();
    expectColumns();

    expect(lastUrl?.searchParams.get("page")).toBe("1");
    expect(lastUrl?.searchParams.get("limit")).toBe("20");
    expect(lastUrl?.searchParams.get("action")).toBeNull();
    expect(lastUrl?.searchParams.get("resource")).toBeNull();
    expect(lastUrl?.searchParams.get("userId")).toBeNull();
    expect(lastUrl?.searchParams.get("ipAddress")).toBeNull();
    expect(lastUrl?.searchParams.get("from")).toBeNull();
    expect(lastUrl?.searchParams.get("to")).toBeNull();
    expect(lastUrl?.searchParams.get("sortBy")).toBeNull();
    expect(lastUrl?.searchParams.get("sortOrder")).toBeNull();
    expect(screen.getByTestId("route-search").textContent).toBe("");

    expect(screen.getByText(formatAuditDate(ENTRY.createdAt, i18n.language))).toBeInTheDocument();
    expect(screen.getByText("u1")).toBeInTheDocument();
    expect(screen.getByText("PATCH /admin/users/u2")).toBeInTheDocument();
    expect(screen.getByText("203.0.113.7")).toBeInTheDocument();
    expect(screen.getByText("84ms")).toBeInTheDocument();
    expect(screen.getByText("200")).toBeInTheDocument();
  });

  it("shows the empty state when the search returns no entries (S5)", async () => {
    server.use(
      http.get(AUDIT_URL, () =>
        HttpResponse.json({ data: [], total: 0, page: 1, limit: 20, totalPages: 0 }),
      ),
    );

    renderPage();

    expect(await screen.findByText(tOps("audit.empty"))).toBeInTheDocument();
  });

  it("reflects the URL filters into the request and keeps them in the inputs (S1)", async () => {
    renderPage("/app/audit?action=user.update&from=2026-11-01&to=2026-11-18&page=2");
    await expectEntry();

    expect(lastUrl?.searchParams.get("action")).toBe("user.update");
    expect(lastUrl?.searchParams.get("from")).toBe("2026-11-01T00:00:00.000Z");
    expect(lastUrl?.searchParams.get("to")).toBe("2026-11-18T23:59:59.999Z");
    expect(lastUrl?.searchParams.get("page")).toBe("2");

    expect(screen.getByLabelText(tOps("audit.filters.action"))).toHaveValue("user.update");
    expect(screen.getByLabelText(tOps("audit.filters.from"))).toHaveValue("2026-11-01");
    expect(screen.getByLabelText(tOps("audit.filters.to"))).toHaveValue("2026-11-18");

    const probe = screen.getByTestId("route-search");
    expect(probe).toHaveTextContent("action=user.update");
    expect(probe).toHaveTextContent("from=2026-11-01");
    expect(probe).toHaveTextContent("to=2026-11-18");
    expect(probe).toHaveTextContent("page=2");
  });

  it("caps the date inputs at today so no future range can be picked (S1)", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-18T12:00:00.000Z"));

    try {
      renderPage();
      await expectEntry();

      expect(screen.getByLabelText(tOps("audit.filters.from"))).toHaveAttribute(
        "max",
        "2026-11-18",
      );
      expect(screen.getByLabelText(tOps("audit.filters.to"))).toHaveAttribute("max", "2026-11-18");
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps the range ordered so from can never pass to (S1)", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-18T12:00:00.000Z"));

    try {
      renderPage("/app/audit?from=2026-11-05&to=2026-11-12");
      await expectEntry();

      expect(screen.getByLabelText(tOps("audit.filters.from"))).toHaveAttribute(
        "max",
        "2026-11-12",
      );
      expect(screen.getByLabelText(tOps("audit.filters.to"))).toHaveAttribute("min", "2026-11-05");
      expect(screen.getByLabelText(tOps("audit.filters.to"))).toHaveAttribute("max", "2026-11-18");
    } finally {
      vi.useRealTimers();
    }
  });

  it("lifts the from ceiling when only from is picked (S1)", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-18T12:00:00.000Z"));

    try {
      renderPage("/app/audit?from=2026-11-05");
      await expectEntry();

      expect(screen.getByLabelText(tOps("audit.filters.from"))).toHaveAttribute(
        "max",
        "2026-11-18",
      );
      expect(screen.getByLabelText(tOps("audit.filters.to"))).toHaveAttribute("min", "2026-11-05");
    } finally {
      vi.useRealTimers();
    }
  });

  it("bounds from by to and leaves to open below when only to is picked (S1)", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-18T12:00:00.000Z"));

    try {
      renderPage("/app/audit?to=2026-11-12");
      await expectEntry();

      expect(screen.getByLabelText(tOps("audit.filters.from"))).toHaveAttribute(
        "max",
        "2026-11-12",
      );
      expect(screen.getByLabelText(tOps("audit.filters.to"))).not.toHaveAttribute("min");
    } finally {
      vi.useRealTimers();
    }
  });

  it("writes the date range and the text filters through to the URL (S1)", async () => {
    renderPage();
    await expectEntry();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(tOps("audit.filters.action")), "user.delete");
    await user.type(screen.getByLabelText(tOps("audit.filters.user")), "u1");
    await user.type(screen.getByLabelText(tOps("audit.filters.ip")), "203.0.113.7");
    await user.type(screen.getByLabelText(tOps("audit.filters.resource")), "user");

    const probe = screen.getByTestId("route-search");
    await waitFor(() => {
      expect(probe).toHaveTextContent("action=user.delete");
    });
    expect(probe).toHaveTextContent("userId=u1");
    expect(probe).toHaveTextContent("ipAddress=203.0.113.7");
    expect(probe).toHaveTextContent("resource=user");
    expect(probe).not.toHaveTextContent("page=");
    await waitFor(() => {
      expect(lastUrl?.searchParams.get("action")).toBe("user.delete");
    });
  });

  it("clears every filter with the clear button (S1)", async () => {
    renderPage("/app/audit?action=user.update&from=2026-11-01&to=2026-11-18&page=2");
    await expectEntry();
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: tOps("audit.filters.clear") }));

    const probe = screen.getByTestId("route-search");
    await waitFor(() => {
      expect(probe.textContent).not.toContain("action=");
    });
    expect(probe.textContent).not.toContain("from=");
    expect(probe.textContent).not.toContain("to=");
    expect(probe.textContent).not.toContain("page=");
  });

  it("requests page 3 from the server when the pagination moves (S3)", async () => {
    renderPage("/app/audit?page=2");
    await expectEntry();
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: tCommon("ui.list.pagination.next") }));

    const probe = screen.getByTestId("route-search");
    await waitFor(() => {
      expect(probe).toHaveTextContent("page=3");
    });
    await waitFor(() => {
      expect(lastUrl?.searchParams.get("page")).toBe("3");
    });
  });

  it("renders nothing interactive and never hits the endpoint without audit:read (S4)", () => {
    renderPage("/app/audit", ["user:read"]);

    expect(screen.queryByRole("button", { name: tOps("audit.refresh") })).toBeNull();
    expect(screen.queryByRole("columnheader")).toBeNull();
    expect(screen.queryByLabelText(tOps("audit.filters.action"))).toBeNull();
    expect(requestCount).toBe(0);
  });

  it("shows the error state with a retry that refetches", async () => {
    let failing = true;
    server.use(
      http.get(AUDIT_URL, () => {
        if (failing) {
          failing = false;

          return HttpResponse.json({ statusCode: 500 }, { status: 500 });
        }

        return HttpResponse.json(PAGE);
      }),
    );

    renderPage();

    expect(await screen.findByText(tOps("audit.errorTitle"))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: tOps("audit.filters.clear") })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: tCommon("error.retry") }));
    await expectEntry();
  });
});

describe("audit logs page — detail sheet (S2)", () => {
  it("opens the sheet with the formatted metadata and the copyable correlationId", async () => {
    renderPage();
    await expectEntry();
    const user = userEvent.setup();
    const writeText = vi.fn(() => Promise.resolve());
    const restoreClipboard = stubClipboard(writeText);

    try {
      await user.click(
        screen.getByRole("button", { name: tOps("audit.detail.view", { action: "user.update" }) }),
      );

      const sheet = await screen.findByRole("dialog");
      expect(within(sheet).getByText("corr-1")).toBeInTheDocument();
      expect(within(sheet).getByText(/"actor": "admin"/)).toBeInTheDocument();
      expect(within(sheet).getByText(/"source": "console"/)).toBeInTheDocument();
      expect(within(sheet).getByText("203.0.113.7")).toBeInTheDocument();
      expect(within(sheet).getByText("Mozilla/5.0 (Test Runner)")).toBeInTheDocument();
      expect(within(sheet).getByText("PATCH")).toBeInTheDocument();
      expect(within(sheet).getByText("/admin/users/u2")).toBeInTheDocument();

      await user.click(within(sheet).getByRole("button", { name: tOps("audit.detail.copy") }));

      expect(writeText).toHaveBeenCalledWith("corr-1");
      expect(
        await within(sheet).findByRole("button", { name: tOps("audit.detail.copied") }),
      ).toBeInTheDocument();
    } finally {
      restoreClipboard();
    }
  });

  it("shows the copy failure label when the clipboard rejects the write", async () => {
    renderPage();
    await expectEntry();
    const user = userEvent.setup();
    const writeText = vi.fn(() => Promise.reject(new Error("denied")));
    const restoreClipboard = stubClipboard(writeText);

    try {
      await user.click(
        screen.getByRole("button", { name: tOps("audit.detail.view", { action: "user.update" }) }),
      );

      const sheet = await screen.findByRole("dialog");
      await user.click(within(sheet).getByRole("button", { name: tOps("audit.detail.copy") }));

      expect(
        await within(sheet).findByRole("button", { name: tOps("audit.detail.copyFailed") }),
      ).toBeInTheDocument();
    } finally {
      restoreClipboard();
    }
  });
});

describe("audit logs page — axe (S5)", () => {
  it("has no axe violations on the rendered page", async () => {
    const { container } = renderPage();
    await expectEntry();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("has no axe violations on the open detail sheet", async () => {
    renderPage();
    await expectEntry();
    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", { name: tOps("audit.detail.view", { action: "user.update" }) }),
    );
    await screen.findByRole("dialog");

    const results = await axe(document.body);
    expect(results).toHaveNoViolations();
  });
});
