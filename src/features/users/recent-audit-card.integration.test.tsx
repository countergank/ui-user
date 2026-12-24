import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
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

import { RecentAuditCard } from "./recent-audit-card";

const AUDIT_URL = "https://test.invalid/admin/audit-logs";
const ME_URL = "https://test.invalid/auth/me";
const AUDIT_READ = "audit:read";
const RETIRED_MOCK_ACTION = "parameter.update";

const tUsers = i18n.getFixedT(null, "users");
const tCommon = i18n.getFixedT(null, "common");

const ENTRIES = [
  {
    id: "a1",
    action: "user.delete",
    resource: "user",
    statusCode: 200,
    duration: 84,
    createdAt: "2024-06-02T10:00:00.000Z",
  },
  {
    id: "a2",
    action: "role.update-permissions",
    resource: "role",
    statusCode: 403,
    duration: 12,
    createdAt: "2024-06-02T09:00:00.000Z",
  },
];

const PAGE = { data: ENTRIES, total: 2, page: 1, limit: 6, totalPages: 1 };

let lastAuditUrl: URL | null = null;
let auditRequests = 0;

const server = setupServer(
  http.get(AUDIT_URL, ({ request }) => {
    lastAuditUrl = new URL(request.url);
    auditRequests += 1;

    return HttpResponse.json(PAGE);
  }),
);

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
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
  lastAuditUrl = null;
  auditRequests = 0;
});

afterAll(() => {
  server.close();
});

function renderCard(permissions: string[] | null = [AUDIT_READ]) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  if (permissions !== null) {
    client.setQueryData(permissionsQueryKey, {
      id: "u1",
      name: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      role: "admin",
      permissions,
    });
  }

  return render(
    <QueryClientProvider client={client}>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <RecentAuditCard />
        </MemoryRouter>
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

describe("recent audit card — MSW", () => {
  it("renders the entries the audit endpoint returns and drops the hardcoded rows (S1, S5)", async () => {
    renderCard();

    expect(await screen.findByText("user.delete")).toBeInTheDocument();
    expect(screen.getByText("user · 200 · 84ms")).toBeInTheDocument();
    expect(screen.getByText("role.update-permissions")).toBeInTheDocument();
    expect(screen.getByText("role · 403 · 12ms")).toBeInTheDocument();
    expect(screen.queryByText(RETIRED_MOCK_ACTION)).toBeNull();
    expect(lastAuditUrl?.searchParams.get("limit")).toBe("6");
  });

  it("shows a loading state while the request is in flight (S4)", async () => {
    let release: () => void = () => undefined;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    server.use(
      http.get(AUDIT_URL, async () => {
        await pending;

        return HttpResponse.json(PAGE);
      }),
    );

    renderCard();

    expect(screen.getByText(tUsers("list.side.audit.loading"))).toBeInTheDocument();
    release();
    expect(await screen.findByText("user.delete")).toBeInTheDocument();
  });

  it("shows the empty state when the endpoint has no audit entries (S4)", async () => {
    server.use(
      http.get(AUDIT_URL, () =>
        HttpResponse.json({ data: [], total: 0, page: 1, limit: 6, totalPages: 0 }),
      ),
    );

    renderCard();

    expect(await screen.findByText(tCommon("audit.empty"))).toBeInTheDocument();
  });

  it("shows the error state when an entry carries a malformed createdAt (S13)", async () => {
    server.use(
      http.get(AUDIT_URL, () =>
        HttpResponse.json({
          data: [{ ...ENTRIES[0], createdAt: "not-a-date" }],
          total: 1,
          page: 1,
          limit: 6,
          totalPages: 1,
        }),
      ),
    );

    renderCard();

    expect(await screen.findByText(tUsers("list.side.audit.error"))).toBeInTheDocument();
    expect(screen.queryByText("user.delete")).toBeNull();
  });

  it("shows an error with a retry that refetches (S6)", async () => {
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

    renderCard();

    expect(await screen.findByText(tUsers("list.side.audit.error"))).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: tCommon("error.retry") }));
    expect(await screen.findByText("user.delete")).toBeInTheDocument();
  });

  it("keeps Ver todo disabled with a clear message until the viewer exists (S3)", async () => {
    renderCard();

    await screen.findByText("user.delete");
    const seeAll = screen.getByRole("button", { name: tUsers("list.side.audit.seeAll") });

    expect(seeAll).toBeDisabled();
    expect(seeAll).toHaveAttribute("title", tCommon("audit.viewerPending"));
  });

  it("refetches the audit when the refresh button is pressed (S8)", async () => {
    let call = 0;
    server.use(
      http.get(AUDIT_URL, () => {
        call += 1;
        auditRequests += 1;

        return HttpResponse.json(
          call === 1
            ? PAGE
            : { ...PAGE, data: [{ ...ENTRIES[0], id: "a3", action: "user.create" }] },
        );
      }),
    );

    renderCard();
    await screen.findByText("user.delete");
    await userEvent.click(screen.getByRole("button", { name: tUsers("list.side.audit.refresh") }));

    expect(await screen.findByText("user.create")).toBeInTheDocument();
    expect(auditRequests).toBe(2);
  });

  it("never requests the audit without audit:read and says so (S7)", async () => {
    renderCard(["user:read"]);

    expect(await screen.findByText(tCommon("audit.forbidden"))).toBeInTheDocument();
    expect(auditRequests).toBe(0);
    expect(screen.queryByRole("button", { name: tUsers("list.side.audit.refresh") })).toBeNull();
  });

  it("stays loading, never forbidden, while the permissions query is unresolved (S14)", async () => {
    let release: () => void = () => undefined;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    server.use(
      http.get(ME_URL, async () => {
        await pending;

        return HttpResponse.json({
          id: "u1",
          name: "Ada",
          lastName: "Lovelace",
          email: "ada@example.com",
          role: "admin",
          permissions: [AUDIT_READ],
          avatarUrl: null,
          recoveryCodesRemaining: 5,
          twoFactorEnabled: null,
        });
      }),
    );

    renderCard(null);

    expect(screen.getByText(tUsers("list.side.audit.loading"))).toBeInTheDocument();
    expect(screen.queryByText(tCommon("audit.forbidden"))).toBeNull();
    release();
    expect(await screen.findByText("user.delete")).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = renderCard();

    await screen.findByText("user.delete");
    expect(await axe(container)).toHaveNoViolations();
  });
});
