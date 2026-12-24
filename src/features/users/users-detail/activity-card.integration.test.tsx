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

import { ActivityCard } from "./activity-card";

const AUDIT_URL = "https://test.invalid/admin/audit-logs";
const ME_URL = "https://test.invalid/auth/me";
const AUDIT_READ = "audit:read";
const SUBJECT_ID = "u1";

const tUsers = i18n.getFixedT(null, "users");
const tCommon = i18n.getFixedT(null, "common");

const ENTRIES = [
  {
    id: "a1",
    userId: SUBJECT_ID,
    action: "user.update",
    resource: "user",
    statusCode: 200,
    duration: 63,
    createdAt: "2024-06-02T10:00:00.000Z",
  },
];

const PAGE = { data: ENTRIES, total: 1, page: 1, limit: 5, totalPages: 1 };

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
      id: "u9",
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
      id: "u9",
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
          <ActivityCard userId={SUBJECT_ID} />
        </MemoryRouter>
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

describe("activity card — MSW", () => {
  it("requests the audit of this user and renders it (S2)", async () => {
    renderCard();

    expect(await screen.findByText("user.update")).toBeInTheDocument();
    expect(screen.getByText("user · 200 · 63ms")).toBeInTheDocument();
    expect(lastAuditUrl?.searchParams.get("userId")).toBe(SUBJECT_ID);
    expect(lastAuditUrl?.searchParams.get("limit")).toBe("5");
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

    expect(screen.getByText(tUsers("detail.activity.loading"))).toBeInTheDocument();
    release();
    expect(await screen.findByText("user.update")).toBeInTheDocument();
  });

  it("shows the empty state when the user has no audit entries (S4)", async () => {
    server.use(
      http.get(AUDIT_URL, () =>
        HttpResponse.json({ data: [], total: 0, page: 1, limit: 5, totalPages: 0 }),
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
          limit: 5,
          totalPages: 1,
        }),
      ),
    );

    renderCard();

    expect(await screen.findByText(tUsers("detail.activity.error"))).toBeInTheDocument();
    expect(screen.queryByText("user.update")).toBeNull();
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

    expect(await screen.findByText(tUsers("detail.activity.error"))).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: tCommon("error.retry") }));
    expect(await screen.findByText("user.update")).toBeInTheDocument();
  });

  it("keeps Ver todo disabled with a clear message until the viewer exists (S3)", async () => {
    renderCard();

    await screen.findByText("user.update");
    const viewAll = screen.getByRole("button", { name: tUsers("detail.activity.viewAll") });

    expect(viewAll).toBeDisabled();
    expect(viewAll).toHaveAttribute("title", tCommon("audit.viewerPending"));
  });

  it("refetches the activity when the refresh button is pressed (S8)", async () => {
    let call = 0;
    server.use(
      http.get(AUDIT_URL, () => {
        call += 1;
        auditRequests += 1;

        return HttpResponse.json(
          call === 1
            ? PAGE
            : { ...PAGE, data: [{ ...ENTRIES[0], id: "a2", action: "user.unlock" }] },
        );
      }),
    );

    renderCard();
    await screen.findByText("user.update");
    await userEvent.click(screen.getByRole("button", { name: tUsers("detail.activity.refresh") }));

    expect(await screen.findByText("user.unlock")).toBeInTheDocument();
    expect(auditRequests).toBe(2);
  });

  it("never requests the audit without audit:read and says so (S7)", async () => {
    renderCard(["user:read"]);

    expect(await screen.findByText(tCommon("audit.forbidden"))).toBeInTheDocument();
    expect(auditRequests).toBe(0);
    expect(screen.queryByRole("button", { name: tUsers("detail.activity.refresh") })).toBeNull();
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
          id: "u9",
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

    expect(screen.getByText(tUsers("detail.activity.loading"))).toBeInTheDocument();
    expect(screen.queryByText(tCommon("audit.forbidden"))).toBeNull();
    release();
    expect(await screen.findByText("user.update")).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = renderCard();

    await screen.findByText("user.update");
    expect(await axe(container)).toHaveNoViolations();
  });
});
