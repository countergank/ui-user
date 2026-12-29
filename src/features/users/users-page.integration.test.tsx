import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import { Toaster } from "@/components/ui/sonner";

import { permissionsQueryKey } from "@/features/authorization/hooks/use-permissions";
import { i18n } from "@/lib/i18n";
import { initialSessionState, sessionStore } from "@/lib/session/session-store";

import { UsersPage } from "./users-page";

const USERS_URL = "https://test.invalid/admin/users";
const ROLES_URL = "https://test.invalid/roles";
const METRICS_URL = "https://test.invalid/admin/users/metrics";
const PERMISSIONS_URL = "https://test.invalid/permissions";
const AUDIT_LOGS_URL = "https://test.invalid/admin/audit-logs";
const EXPORT_URL = "https://test.invalid/admin/users/export.csv";

const RECENT_AUDIT = {
  data: [
    {
      id: "a1",
      action: "user.update",
      resource: "user",
      statusCode: 200,
      duration: 84,
      createdAt: "2024-06-02T10:00:00.000Z",
    },
  ],
  total: 1,
  page: 1,
  limit: 6,
  totalPages: 1,
};

const ROLES_CATALOG = {
  data: [
    { _id: "r1", name: "admin", description: "Admin" },
    { _id: "r2", name: "user", description: "User" },
    { _id: "r3", name: "moderator", description: "Moderator" },
  ],
  total: 3,
  page: 1,
  limit: 100,
  totalPages: 1,
};

const tUsers = i18n.getFixedT(null, "users");

const USERS = [
  {
    id: "u1",
    name: "Ada",
    lastName: "Lovelace",
    email: "ada@example.com",
    userName: "ada",
    avatarUrl: "https://cdn.example/ada.png",
    role: "admin",
    createdAt: "2024-05-01T10:00:00.000Z",
    updatedAt: "2024-05-02T10:00:00.000Z",
    isActive: true,
    lockedUntil: null,
    failedLoginAttempts: 0,
    emailVerified: true,
    hasPendingEmailChange: false,
    hasPendingPasswordReset: false,
  },
  {
    id: "u2",
    name: "Grace",
    lastName: "Hopper",
    email: "grace@example.com",
    userName: "grace",
    role: "user",
    createdAt: "2024-05-03T10:00:00.000Z",
    updatedAt: "2024-05-03T10:00:00.000Z",
    isActive: false,
    lockedUntil: null,
    failedLoginAttempts: 2,
    emailVerified: false,
    hasPendingEmailChange: false,
    hasPendingPasswordReset: false,
  },
  {
    id: "u3",
    name: "Alan",
    lastName: "Turing",
    email: "alan@example.com",
    userName: "alan",
    avatarUrl: "uploads/avatars/alan.png",
    role: "user",
    createdAt: "2024-05-04T10:00:00.000Z",
    updatedAt: "2024-05-04T10:00:00.000Z",
    isActive: true,
    lockedUntil: new Date(Date.now() + 3_600_000).toISOString(),
    failedLoginAttempts: 5,
    emailVerified: true,
    hasPendingEmailChange: true,
    hasPendingPasswordReset: false,
  },
];

const PAGE = { data: USERS, total: 3, page: 1, limit: 20, totalPages: 1 };

const METRICS = {
  total: 1248,
  active: 1187,
  locked: 7,
  unverifiedEmail: 23,
  newLast30Days: 58,
  newPrevious30Days: 56,
  roleDistribution: { admin: 12, user: 1208, viewer: 28 },
};

const DISTRIBUTED_ROLE_COUNT = Object.keys(METRICS.roleDistribution).length;
const RETIRED_SIMULATED_ROLE_COUNT = (1_106).toLocaleString();

const PERMISSIONS_PAGE = {
  data: [{ _id: "p1", name: "user:read", description: "Read users" }],
  total: 22,
  page: 1,
  limit: 100,
  totalPages: 1,
};

const RealImage = window.Image;

class LoadedAvatarImage {
  complete = false;
  naturalWidth = 0;
  #listeners = new Set<(event: unknown) => void>();

  addEventListener(_type: string, listener: (event: unknown) => void): void {
    this.#listeners.add(listener);
  }

  removeEventListener(_type: string, listener: (event: unknown) => void): void {
    this.#listeners.delete(listener);
  }

  set src(_value: string) {
    this.complete = true;
    this.naturalWidth = 64;
  }
}

const ADMIN_PROFILE = {
  id: "u1",
  name: "Ada",
  lastName: "Lovelace",
  email: "ada@example.com",
  role: "admin",
  permissions: ["*"],
};

let lastUrl: URL | null = null;
let requestCount = 0;

const server = setupServer(
  http.get(USERS_URL, ({ request }) => {
    lastUrl = new URL(request.url);
    requestCount += 1;

    return HttpResponse.json(PAGE);
  }),
  http.get(ROLES_URL, () => HttpResponse.json(ROLES_CATALOG)),
  http.get(METRICS_URL, () => HttpResponse.json(METRICS)),
  http.get(PERMISSIONS_URL, () => HttpResponse.json(PERMISSIONS_PAGE)),
  http.get(AUDIT_LOGS_URL, () => HttpResponse.json(RECENT_AUDIT)),
);

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
  window.Image = LoadedAvatarImage as unknown as typeof Image;
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = vi.fn();
  Element.prototype.releasePointerCapture = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  toast.dismiss();
  server.resetHandlers();
  lastUrl = null;
  requestCount = 0;
});

afterAll(() => {
  server.close();
  window.Image = RealImage;
  (Element.prototype as Partial<Element>).hasPointerCapture = undefined;
  (Element.prototype as Partial<Element>).setPointerCapture = undefined;
  (Element.prototype as Partial<Element>).releasePointerCapture = undefined;
  (Element.prototype as Partial<Element>).scrollIntoView = undefined;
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

function RouteProbe() {
  const { search } = useLocation();

  return <p data-testid="route-search">{search}</p>;
}

function renderPage(entry = "/app/users", permissions: string[] = ["*"]) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(permissionsQueryKey, { ...ADMIN_PROFILE, permissions });

  return render(
    <QueryClientProvider client={client}>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={[entry]}>
          <UsersPage />
          <RouteProbe />
          <Toaster />
        </MemoryRouter>
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

async function expectRows() {
  expect(await screen.findByText("Ada Lovelace")).toBeInTheDocument();
  expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
}

describe("users page — MSW", () => {
  it("renders the rows and always sends page (S7)", async () => {
    renderPage();
    await expectRows();

    expect(lastUrl?.searchParams.get("page")).toBe("1");
    expect(lastUrl?.searchParams.get("limit")).toBe("20");
    expect(lastUrl?.searchParams.get("sortBy")).toBe("createdAt");
    expect(lastUrl?.searchParams.get("sortOrder")).toBe("desc");
    expect(lastUrl?.searchParams.get("search")).toBeNull();
  });

  it("reflects the URL into the request, both directions (S9, S14)", async () => {
    renderPage("/app/users?page=2&search=ada&role=admin&isActive=false&sortBy=email&sortOrder=asc");
    await expectRows();

    expect(lastUrl?.searchParams.get("page")).toBe("2");
    expect(lastUrl?.searchParams.get("search")).toBe("ada");
    expect(lastUrl?.searchParams.get("role")).toBe("admin");
    expect(lastUrl?.searchParams.get("isActive")).toBe("false");
    expect(lastUrl?.searchParams.get("sortBy")).toBe("email");
    expect(lastUrl?.searchParams.get("sortOrder")).toBe("asc");
  });

  it("applies the role filter through the URL and resets the page (S14)", async () => {
    renderPage("/app/users?page=3");
    await expectRows();
    const user = userEvent.setup();

    await user.click(screen.getByRole("combobox", { name: tUsers("list.filters.role") }));
    await user.click(await screen.findByRole("option", { name: "admin" }));

    const probe = screen.getByTestId("route-search");
    await waitFor(() => {
      expect(probe).toHaveTextContent("role=admin");
    });
    expect(probe).not.toHaveTextContent("page=");
    await waitFor(() => {
      expect(lastUrl?.searchParams.get("role")).toBe("admin");
      expect(lastUrl?.searchParams.get("page")).toBe("1");
    });
  });

  it("clears the role filter with the every-role option", async () => {
    renderPage("/app/users?role=admin");
    await expectRows();
    const user = userEvent.setup();

    await user.click(screen.getByRole("combobox", { name: tUsers("list.filters.role") }));
    await user.click(await screen.findByRole("option", { name: tUsers("list.filters.roles") }));

    const probe = screen.getByTestId("route-search");
    await waitFor(() => {
      expect(probe.textContent).not.toContain("role=");
    });
  });

  it("offers the roles from GET /roles in the selector and reflects the active one (S1)", async () => {
    renderPage("/app/users?role=admin");
    await expectRows();
    const user = userEvent.setup();

    const trigger = screen.getByRole("combobox", { name: tUsers("list.filters.role") });
    expect(trigger).toHaveTextContent("admin");

    await user.click(trigger);
    expect(await screen.findByRole("option", { name: "user" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "moderator" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "viewer" })).not.toBeInTheDocument();
    expect(screen.getByRole("option", { name: tUsers("list.filters.roles") })).toBeInTheDocument();
  });

  it("falls back to the typed role catalog when GET /roles fails (S3)", async () => {
    server.use(http.get(ROLES_URL, () => HttpResponse.json({}, { status: 500 })));
    renderPage();
    await expectRows();
    const user = userEvent.setup();

    await user.click(screen.getByRole("combobox", { name: tUsers("list.filters.role") }));
    expect(await screen.findByRole("option", { name: "admin" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "user" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "viewer" })).toBeInTheDocument();
  });

  it("shows the user photo in the column when one exists and initials otherwise (113 S1, S2)", async () => {
    renderPage();
    await expectRows();

    const adaImg = rowOf("Ada Lovelace").querySelector("img");
    expect(adaImg?.getAttribute("src")).toBe("https://cdn.example/ada.png");

    const alanImg = rowOf("Alan Turing").querySelector("img");
    expect(alanImg?.getAttribute("src")).toMatch(/\/+uploads\/avatars\/alan\.png$/);

    const graceRow = rowOf("Grace Hopper");
    expect(graceRow.querySelector("img")).toBeNull();
    expect(within(graceRow).getByText("GH")).toBeInTheDocument();
  });

  it("paints consecutive avatars with different palette tones", async () => {
    renderPage();
    await expectRows();

    const tones = screen
      .getAllByText(/Ada Lovelace|Grace Hopper|Alan Turing/)
      .map((name) => name.closest("div")?.querySelector("span:first-child")?.className ?? "");

    expect(tones[0]).not.toBe(tones[1]);
    expect(tones[1]).not.toBe(tones[2]);
    expect(tones.every((tone) => /avatar-\d-bg/.test(tone))).toBe(true);
  });

  it("changes the page size from the toolbar, goes back to the first page and refetches with the new limit (136 S2, S3)", async () => {
    renderPage("/app/users?page=2");
    await expectRows();
    const user = userEvent.setup();

    await user.click(screen.getByRole("combobox", { name: tUsers("list.pageSize") }));
    await user.click(
      await screen.findByRole("option", { name: `5 / ${tUsers("list.pageShort")}` }),
    );

    const probe = screen.getByTestId("route-search");
    await waitFor(() => {
      expect(probe).toHaveTextContent("limit=5");
    });
    expect(probe).not.toHaveTextContent("page=");
    await waitFor(() => {
      expect(lastUrl?.searchParams.get("limit")).toBe("5");
      expect(lastUrl?.searchParams.get("page")).toBe("1");
    });
    expect(screen.getByRole("combobox", { name: tUsers("list.pageSize") }).textContent.trim()).toBe(
      `5 / ${tUsers("list.pageShort")}`,
    );
  });

  it("keeps the page usable with an invalid limit in the URL (136 S5)", async () => {
    renderPage("/app/users?limit=abc");
    await expectRows();

    expect(lastUrl?.searchParams.get("limit")).toBe("20");
    expect(screen.getByRole("combobox", { name: tUsers("list.pageSize") })).toHaveTextContent("20");
  });

  it("shows the page size selector and the summary once", async () => {
    renderPage();
    await expectRows();

    expect(screen.getByRole("combobox", { name: tUsers("list.pageSize") })).toHaveTextContent("20");

    const summary = i18n.getFixedT(null, "common")("ui.list.pagination.summary", {
      from: 1,
      to: 3,
      total: 3,
    });

    expect(screen.getAllByText(summary)).toHaveLength(1);
  });

  it("sorts from the table header through the URL (S2)", async () => {
    renderPage();
    await expectRows();
    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", { name: `Sort by ${tUsers("list.columns.user").toUpperCase()}` }),
    );

    const probe = screen.getByTestId("route-search");
    await waitFor(() => {
      expect(probe).toHaveTextContent("sortBy=name");
      expect(probe).toHaveTextContent("sortOrder=asc");
    });
  });

  it("paginates from the footer through the URL", async () => {
    server.use(
      http.get(USERS_URL, ({ request }) => {
        lastUrl = new URL(request.url);

        return HttpResponse.json({ ...PAGE, totalPages: 3, total: 60 });
      }),
    );
    renderPage();
    await expectRows();
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Next page" }));

    const probe = screen.getByTestId("route-search");
    await waitFor(() => {
      expect(probe).toHaveTextContent("page=2");
    });
  });

  it("shows the empty state with its CTA (S10)", async () => {
    server.use(
      http.get(USERS_URL, () =>
        HttpResponse.json({ data: [], total: 0, page: 1, limit: 20, totalPages: 0 }),
      ),
    );

    renderPage();

    expect(await screen.findByText(tUsers("list.empty"))).toBeInTheDocument();
    const createLinks = screen.getAllByRole("link", { name: tUsers("list.actions.create") });
    expect(createLinks).toHaveLength(2);
    for (const link of createLinks) {
      expect(link).toHaveAttribute("href", "/app/users/new");
    }
    expect(screen.queryByText("Ada Lovelace")).not.toBeInTheDocument();
  });

  it("shows the error state and recovers with retry (S10)", async () => {
    server.use(http.get(USERS_URL, () => HttpResponse.json({}, { status: 500 })));

    renderPage();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Could not load data");
    expect(screen.queryByText("Ada Lovelace")).not.toBeInTheDocument();

    server.use(http.get(USERS_URL, () => HttpResponse.json(PAGE)));
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    await expectRows();
  });

  it("hides every action from a user:read-only session (S4, S11)", async () => {
    renderPage("/app/users", ["user:read"]);
    await expectRows();

    expect(screen.queryByRole("link", { name: tUsers("list.actions.create") })).toBeNull();
    expect(screen.queryByRole("link", { name: tUsers("list.actions.edit") })).toBeNull();
    expect(screen.getAllByRole("link", { name: tUsers("list.actions.view") })).toHaveLength(3);
    expect(screen.queryByRole("button", { name: tUsers("list.actions.activate") })).toBeNull();
    expect(screen.queryByRole("button", { name: tUsers("list.actions.deactivate") })).toBeNull();
    expect(screen.queryByRole("button", { name: tUsers("list.actions.unlock") })).toBeNull();
    expect(screen.queryByRole("button", { name: tUsers("list.actions.delete") })).toBeNull();
  });

  it("shows the row actions the wildcard grant authorizes (S11)", async () => {
    renderPage();
    await expectRows();

    const createLink = screen.getByRole("link", { name: tUsers("list.actions.create") });
    expect(createLink).toHaveAttribute("href", "/app/users/new");
    const editLinks = screen.getAllByRole("link", { name: tUsers("list.actions.edit") });
    expect(editLinks).toHaveLength(3);
    expect(editLinks[0]).toHaveAttribute("href", "/app/users/u1/edit");
    expect(editLinks[1]).toHaveAttribute("href", "/app/users/u2/edit");
    expect(editLinks[2]).toHaveAttribute("href", "/app/users/u3/edit");
    expect(screen.getAllByRole("button", { name: tUsers("list.actions.deactivate") })).toHaveLength(
      2,
    );
    expect(
      screen.getByRole("button", { name: tUsers("list.actions.activate") }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: tUsers("list.actions.unlock") })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: tUsers("list.actions.delete") })).toHaveLength(3);
  });

  it("links every row to its own detail page (COU-291 S9)", async () => {
    renderPage();
    await expectRows();

    const viewLinks = screen.getAllByRole("link", { name: tUsers("list.actions.view") });
    expect(viewLinks).toHaveLength(3);
    expect(viewLinks[0]).toHaveAttribute("href", "/app/users/u1");
    expect(viewLinks[1]).toHaveAttribute("href", "/app/users/u2");
    expect(viewLinks[2]).toHaveAttribute("href", "/app/users/u3");
  });

  it("renders each status in its own tone, the role and the local creation date (S5)", async () => {
    renderPage();
    await expectRows();

    const table = within(screen.getByRole("table"));
    const active = table.getAllByText(new RegExp(tUsers("list.status.active")));

    expect(active).toHaveLength(1);
    expect(active[0]).toHaveClass("text-success");
    expect(table.getByText(new RegExp(tUsers("list.status.inactive")))).toHaveClass(
      "text-muted-foreground",
    );
    expect(table.getByText(new RegExp(tUsers("list.status.blocked")))).toHaveClass(
      "text-destructive",
    );
    expect(screen.getAllByText("admin").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/2024/)).toHaveLength(3);
  });

  it("renders the email verification state from the row fields", async () => {
    renderPage();
    await expectRows();

    expect(
      within(rowOf("Ada Lovelace")).getByText(tUsers("list.verification.verified")),
    ).toHaveClass("text-success");
    expect(
      within(rowOf("Grace Hopper")).getByText(tUsers("list.verification.pending")),
    ).toHaveClass("text-warning");
    expect(
      within(rowOf("Alan Turing")).getByText(tUsers("list.verification.verified")),
    ).toBeInTheDocument();
  });

  it("shows the lock indicator with lockedUntil and failed attempts in the blocked row (54 S3)", async () => {
    renderPage();
    await expectRows();

    const status = within(rowOf("Alan Turing")).getByText(
      new RegExp(tUsers("list.status.blocked")),
    );
    const title = status.getAttribute("title") ?? "";

    expect(title).toContain(tUsers("unlock.lockedSince"));
    expect(title).toContain(tUsers("unlock.attempts"));
    expect(title).toContain("5");
  });

  it("sorts the email verification column through the URL", async () => {
    renderPage();
    await expectRows();
    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: `Sort by ${tUsers("list.columns.verification").toUpperCase()}`,
      }),
    );

    const probe = screen.getByTestId("route-search");
    await waitFor(() => {
      expect(probe).toHaveTextContent("sortBy=emailVerified");
      expect(probe).toHaveTextContent("sortOrder=asc");
    });
    await waitFor(() => {
      expect(lastUrl?.searchParams.get("sortBy")).toBe("emailVerified");
    });
  });

  it("refetches the current page from the refresh control", async () => {
    const user = userEvent.setup();
    renderPage("/app/users?page=2");

    await waitFor(() => {
      expect(requestCount).toBeGreaterThan(0);
    });
    const before = requestCount;

    await user.click(screen.getByRole("button", { name: i18n.t("ui.list.refresh") }));

    await waitFor(() => {
      expect(requestCount).toBe(before + 1);
    });
    expect(lastUrl?.searchParams.get("page")).toBe("2");
  });

  it("has no axe violations on the loaded page (S12)", async () => {
    const { container } = renderPage();
    await expectRows();

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("users page — export CSV (123)", () => {
  interface UrlStatics {
    createObjectURL: typeof URL.createObjectURL;
    revokeObjectURL: typeof URL.revokeObjectURL;
  }

  function saveUrlStatics(): UrlStatics {
    return {
      // eslint-disable-next-line @typescript-eslint/unbound-method -- the saved static is re-assigned verbatim in the test's finally block and never invoked off the URL object.
      createObjectURL: URL.createObjectURL,
      // eslint-disable-next-line @typescript-eslint/unbound-method -- the saved static is re-assigned verbatim in the test's finally block and never invoked off the URL object.
      revokeObjectURL: URL.revokeObjectURL,
    };
  }

  function restoreUrlStatics(statics: UrlStatics): void {
    URL.createObjectURL = statics.createObjectURL;
    URL.revokeObjectURL = statics.revokeObjectURL;
  }

  async function blobText(blob: Blob): Promise<string> {
    const readable: { text?: () => Promise<string> } = blob;

    if (typeof readable.text === "function") {
      return await readable.text();
    }

    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error("blob could not be read"));
        }
      };
      reader.onerror = () => {
        reject(reader.error ?? new Error("blob could not be read"));
      };
      reader.readAsText(blob);
    });
  }

  it("enables the export button and drops the pending-feature title (123 S1, S4)", async () => {
    renderPage();
    await expectRows();

    const exportButton = screen.getByRole("button", { name: tUsers("list.exportLabel") });
    expect(exportButton).toBeEnabled();
    expect(exportButton).not.toHaveAttribute("title");
  });

  it("downloads the CSV with the active filters and a date-stamped file name (123 S1, S2)", async () => {
    const exportUrls: URL[] = [];
    server.use(
      http.get(EXPORT_URL, ({ request }) => {
        exportUrls.push(new URL(request.url));

        return HttpResponse.text("id,name\n1,Ada\n", {
          headers: { "content-type": "text/csv; charset=utf-8" },
        });
      }),
    );

    renderPage("/app/users?search=ada&role=admin&isActive=false&sortBy=email&sortOrder=asc&page=3");
    await expectRows();

    const createdBlobs: Blob[] = [];
    const clickedAnchors: HTMLAnchorElement[] = [];
    const connectedAtClick: boolean[] = [];
    const revokeCallsAtClick: number[] = [];
    const revokeObjectURL = vi.fn();
    const urlStatics = saveUrlStatics();
    URL.createObjectURL = (blob: Blob) => {
      createdBlobs.push(blob);

      return "blob:export";
    };
    URL.revokeObjectURL = revokeObjectURL;
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(function stubClick(this: HTMLAnchorElement) {
        connectedAtClick.push(this.isConnected);
        clickedAnchors.push(this);
        void Promise.resolve().then(() => {
          revokeCallsAtClick.push(revokeObjectURL.mock.calls.length);
        });
      });

    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-18T12:00:00.000Z"));

    try {
      const user = userEvent.setup();

      await user.click(screen.getByRole("button", { name: tUsers("list.exportLabel") }));

      await waitFor(() => {
        expect(clickedAnchors).toHaveLength(1);
      });

      expect(exportUrls).toHaveLength(1);
      expect(exportUrls[0].searchParams.get("search")).toBe("ada");
      expect(exportUrls[0].searchParams.get("role")).toBe("admin");
      expect(exportUrls[0].searchParams.get("isActive")).toBe("false");
      expect(exportUrls[0].searchParams.get("page")).toBeNull();
      expect(exportUrls[0].searchParams.get("limit")).toBeNull();
      expect(exportUrls[0].searchParams.get("sortBy")).toBeNull();
      expect(exportUrls[0].searchParams.get("sortOrder")).toBeNull();

      expect(clickedAnchors[0]).toHaveAttribute("download", "users-2026-11-18.csv");
      expect(connectedAtClick[0]).toBe(true);
      expect(revokeCallsAtClick[0]).toBe(0);
      expect(createdBlobs).toHaveLength(1);
      expect(createdBlobs[0].type).toBe("text/csv;charset=utf-8");
      await expect(blobText(createdBlobs[0])).resolves.toBe("id,name\n1,Ada\n");
      await waitFor(() => {
        expect(revokeObjectURL).toHaveBeenCalledWith("blob:export");
      });
    } finally {
      vi.useRealTimers();
      clickSpy.mockRestore();
      restoreUrlStatics(urlStatics);
    }
  });

  it("stamps the file name with the initiation date when the export crosses UTC midnight (123 S13)", async () => {
    let resolveExport: ((response: Response) => void) | undefined;
    const clickedAnchors: HTMLAnchorElement[] = [];
    server.use(
      http.get(
        EXPORT_URL,
        () =>
          new Promise<Response>((resolve) => {
            resolveExport = resolve;
          }),
      ),
    );

    renderPage();
    await expectRows();

    const urlStatics = saveUrlStatics();
    URL.createObjectURL = () => "blob:export";
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(function stubClick(this: HTMLAnchorElement) {
        clickedAnchors.push(this);
      });

    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-18T23:59:30.000Z"));

    try {
      const user = userEvent.setup();

      await user.click(screen.getByRole("button", { name: tUsers("list.exportLabel") }));

      await waitFor(() => {
        expect(resolveExport).toBeDefined();
      });

      vi.setSystemTime(new Date("2026-11-19T00:00:30.000Z"));
      resolveExport?.(
        HttpResponse.text("id,name\n1,Ada\n", {
          headers: { "content-type": "text/csv; charset=utf-8" },
        }),
      );

      await waitFor(() => {
        expect(clickedAnchors).toHaveLength(1);
      });

      expect(clickedAnchors[0]).toHaveAttribute("download", "users-2026-11-18.csv");
    } finally {
      vi.useRealTimers();
      clickSpy.mockRestore();
      restoreUrlStatics(urlStatics);
    }
  });

  it("requests the bare export path when no filter is active (123 S1)", async () => {
    const exportUrls: URL[] = [];
    server.use(
      http.get(EXPORT_URL, ({ request }) => {
        exportUrls.push(new URL(request.url));

        return HttpResponse.text("id,name\n1,Ada\n", {
          headers: { "content-type": "text/csv; charset=utf-8" },
        });
      }),
    );

    renderPage();
    await expectRows();

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    const urlStatics = saveUrlStatics();
    const revokeObjectURL = vi.fn();
    URL.createObjectURL = () => "blob:export";
    URL.revokeObjectURL = revokeObjectURL;

    try {
      const user = userEvent.setup();

      await user.click(screen.getByRole("button", { name: tUsers("list.exportLabel") }));

      await waitFor(() => {
        expect(clickSpy).toHaveBeenCalled();
      });

      expect(exportUrls).toHaveLength(1);
      expect(exportUrls[0].search).toBe("");
      await waitFor(() => {
        expect(revokeObjectURL).toHaveBeenCalledWith("blob:export");
      });
    } finally {
      clickSpy.mockRestore();
      restoreUrlStatics(urlStatics);
    }
  });

  it("shows the export error toast and downloads nothing when the export fails (123 S3)", async () => {
    server.use(
      http.get(EXPORT_URL, () =>
        HttpResponse.json(
          { statusCode: 500, code: "COU-500", message: "export failed", traceId: "t-1" },
          { status: 500 },
        ),
      ),
    );

    renderPage();
    await expectRows();

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    const urlStatics = saveUrlStatics();
    const createObjectURL = vi.fn(() => "blob:export");
    URL.createObjectURL = createObjectURL;

    try {
      const user = userEvent.setup();

      await user.click(screen.getByRole("button", { name: tUsers("list.exportLabel") }));

      expect(await screen.findByText(tUsers("list.exportError"))).toBeInTheDocument();
      expect(clickSpy).not.toHaveBeenCalled();
      expect(createObjectURL).not.toHaveBeenCalled();
    } finally {
      clickSpy.mockRestore();
      restoreUrlStatics(urlStatics);
    }
  });
});

describe("UsersPage KPIs", () => {
  it("shows the percentage line under the total and the active counts", async () => {
    renderPage();

    const tUsers = i18n.getFixedT(null, "users");

    expect(await screen.findByText(tUsers("list.kpi.totalHint"))).toBeTruthy();
    expect(screen.getByText(tUsers("list.kpi.activeHint"))).toBeTruthy();
  });
});

describe("UsersPage header", () => {
  it("reports how many accounts exist, from the list total", async () => {
    server.use(http.get(USERS_URL, () => HttpResponse.json({ ...PAGE, total: 1248 })));

    renderPage();

    const expected = i18n.getFixedT(null, "users")("list.subtitle", {
      count: 1248,
      roles: 3,
      permissions: 22,
    });

    expect(await screen.findByText(expected)).toBeTruthy();
  });
});

function kpiCard(key: string): HTMLElement {
  return screen.getByTestId(`kpi-${key}`);
}

describe("users page — real metrics (122)", () => {
  it("shows the four KPI values from GET /admin/users/metrics (S1)", async () => {
    renderPage();
    await expectRows();

    expect(await screen.findByTestId("kpi-total")).toHaveTextContent((1248).toLocaleString());
    expect(kpiCard("active")).toHaveTextContent((1187).toLocaleString());
    expect(kpiCard("blocked")).toHaveTextContent("7");
    expect(kpiCard("unverified")).toHaveTextContent("23");
  });

  it("builds the role distribution from metrics.roleDistribution (S2)", async () => {
    renderPage();
    await expectRows();

    const card = await screen.findByTestId("role-distribution-card");
    expect(within(card).getByText("admin")).toBeInTheDocument();
    expect(within(card).getByText((12).toLocaleString())).toBeInTheDocument();
    expect(within(card).getByText("user")).toBeInTheDocument();
    expect(within(card).getByText((1208).toLocaleString())).toBeInTheDocument();
    expect(within(card).getByText("viewer")).toBeInTheDocument();
    expect(within(card).getByText((28).toLocaleString())).toBeInTheDocument();
    expect(within(card).getByText(DISTRIBUTED_ROLE_COUNT.toLocaleString())).toBeInTheDocument();
    expect(within(card).queryByText(RETIRED_SIMULATED_ROLE_COUNT)).toBeNull();
    expect(screen.getByTestId("role-bar-user")).toHaveStyle({ width: "97%" });
    expect(screen.getByTestId("role-bar-admin")).toHaveStyle({ width: "1%" });
  });

  it("counts roles and permissions for the subtitle from GET /roles and GET /permissions (S3)", async () => {
    server.use(
      http.get(ROLES_URL, () =>
        HttpResponse.json({
          data: [
            { _id: "r1", name: "admin", description: "Admin" },
            { _id: "r2", name: "user", description: "User" },
            { _id: "r3", name: "viewer", description: "Viewer" },
            { _id: "r4", name: "auditor", description: "Auditor" },
          ],
          total: 4,
          page: 1,
          limit: 100,
          totalPages: 1,
        }),
      ),
      http.get(PERMISSIONS_URL, () => HttpResponse.json({ ...PERMISSIONS_PAGE, total: 41 })),
      http.get(USERS_URL, () => HttpResponse.json({ ...PAGE, total: 1248 })),
    );

    renderPage();

    const expected = i18n.getFixedT(null, "users")("list.subtitle", {
      count: 1248,
      roles: 4,
      permissions: 41,
    });

    expect(await screen.findByText(expected)).toBeInTheDocument();
  });

  it("shows a loading state while the metrics request is pending (S4)", async () => {
    let resolveMetrics: ((response: Response) => void) | undefined;
    server.use(
      http.get(
        METRICS_URL,
        () =>
          new Promise<Response>((resolve) => {
            resolveMetrics = resolve;
          }),
      ),
    );
    renderPage();
    await expectRows();

    const loading = await screen.findAllByText(tUsers("list.metrics.loading"));
    expect(loading.length).toBeGreaterThan(0);
    expect(screen.queryByTestId("kpi-total")).toBeNull();

    resolveMetrics?.(HttpResponse.json(METRICS));

    expect(await screen.findByTestId("kpi-total")).toHaveTextContent((1248).toLocaleString());
  });

  it("shows the metrics error with retry and recovers (S4)", async () => {
    let fail = true;
    server.use(
      http.get(METRICS_URL, () =>
        fail ? HttpResponse.json({}, { status: 500 }) : HttpResponse.json(METRICS),
      ),
    );
    renderPage();
    await expectRows();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Could not load data");
    expect(screen.queryByTestId("kpi-total")).toBeNull();

    fail = false;
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByTestId("kpi-total")).toHaveTextContent((1248).toLocaleString());
  });

  it("shows the metrics error state when a 200 returns a malformed metrics payload (S9)", async () => {
    server.use(http.get(METRICS_URL, () => HttpResponse.json({ ...METRICS, total: "many" })));
    renderPage();
    await expectRows();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Could not load data");
    expect(screen.queryByTestId("kpi-total")).toBeNull();
  });

  it("shows the counters error with retry and recovers when roles and permissions fail (S7)", async () => {
    let rolesFail = true;
    let permissionsFail = true;
    server.use(
      http.get(ROLES_URL, () =>
        rolesFail ? HttpResponse.json({}, { status: 500 }) : HttpResponse.json(ROLES_CATALOG),
      ),
      http.get(PERMISSIONS_URL, () =>
        permissionsFail
          ? HttpResponse.json({}, { status: 500 })
          : HttpResponse.json(PERMISSIONS_PAGE),
      ),
    );
    renderPage();
    await expectRows();

    expect(await screen.findByRole("alert")).toHaveTextContent(tUsers("list.countersError"));

    rolesFail = false;
    permissionsFail = false;
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    const expected = i18n.getFixedT(null, "users")("list.subtitle", {
      count: PAGE.total,
      roles: ROLES_CATALOG.data.length,
      permissions: PERMISSIONS_PAGE.total,
    });

    expect(await screen.findByText(expected)).toBeInTheDocument();
  });

  it("names the permission counter when only GET /permissions fails (S13)", async () => {
    server.use(http.get(PERMISSIONS_URL, () => HttpResponse.json({}, { status: 500 })));
    renderPage();
    await expectRows();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      tUsers("list.countersErrorPermissions"),
    );
  });

  it("names the role counter when only GET /roles fails (S13)", async () => {
    server.use(http.get(ROLES_URL, () => HttpResponse.json({}, { status: 500 })));
    renderPage();
    await expectRows();

    expect(await screen.findByRole("alert")).toHaveTextContent(tUsers("list.countersErrorRoles"));
  });

  it("does not request the permission catalog without permission:read (S3)", async () => {
    let permissionRequests = 0;
    server.use(
      http.get(PERMISSIONS_URL, () => {
        permissionRequests += 1;

        return HttpResponse.json(PERMISSIONS_PAGE);
      }),
    );
    renderPage("/app/users", ["user:read"]);
    await expectRows();
    await screen.findByTestId("kpi-total");

    expect(permissionRequests).toBe(0);
    expect(
      screen.getByText(
        tUsers("list.subtitleNoPermissions", {
          count: PAGE.total,
          roles: ROLES_CATALOG.data.length,
        }),
      ),
    ).toBeInTheDocument();
  });
});

function rowOf(text: string): HTMLElement {
  const row = screen.getByText(text).closest("tr");
  if (row === null) {
    throw new Error(`missing table row for ${text}`);
  }

  return row;
}

describe("users page — delete (53)", () => {
  it("keeps the session's own row delete disabled and the other rows enabled (S2)", async () => {
    renderPage();
    await expectRows();

    const selfButton = within(rowOf("Ada Lovelace")).getByRole("button", {
      name: tUsers("list.actions.delete"),
    });
    expect(selfButton).toBeDisabled();
    expect(selfButton).toHaveAttribute("title", tUsers("delete.selfBlocked"));
    expect(
      within(rowOf("Grace Hopper")).getByRole("button", {
        name: tUsers("list.actions.delete"),
      }),
    ).toBeEnabled();
    expect(
      within(rowOf("Alan Turing")).getByRole("button", {
        name: tUsers("list.actions.delete"),
      }),
    ).toBeEnabled();
  });

  it("confirms with the typed phrase, DELETEs and refreshes the rows (S1, S7)", async () => {
    let deleteCount = 0;
    let deleted = false;
    server.use(
      http.delete(`${USERS_URL}/u2`, () => {
        deleteCount += 1;
        deleted = true;

        return HttpResponse.json({ message: "ok-deleted", userId: "u2" });
      }),
      http.get(USERS_URL, () =>
        HttpResponse.json(deleted ? { ...PAGE, data: [USERS[0], USERS[2]], total: 2 } : PAGE),
      ),
    );
    renderPage();
    await expectRows();
    const user = userEvent.setup();

    await user.click(
      within(rowOf("Grace Hopper")).getByRole("button", { name: tUsers("list.actions.delete") }),
    );

    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toHaveTextContent(tUsers("delete.confirmTitle"));
    expect(within(dialog).getByRole("button", { name: tUsers("delete.action") })).toBeDisabled();

    await user.type(within(dialog).getByRole("textbox"), "grace@example.com");
    await user.click(within(dialog).getByRole("button", { name: tUsers("delete.action") }));

    expect(deleteCount).toBe(1);
    expect(await screen.findByText("ok-deleted")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByText("Grace Hopper")).not.toBeInTheDocument();
    });
  });
});

describe("users page — active toggle (COU-293)", () => {
  it("confirms and PATCHes the toggle endpoint from the row action (S1, S7, S9)", async () => {
    let patchCount = 0;
    server.use(
      http.patch(`${USERS_URL}/u3/active`, () => {
        patchCount += 1;

        return HttpResponse.json({ ...USERS[2], isActive: false });
      }),
    );
    renderPage();
    await expectRows();
    const user = userEvent.setup();

    const row = rowOf("Alan Turing");
    await user.click(within(row).getByRole("button", { name: tUsers("list.actions.deactivate") }));

    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toHaveTextContent(tUsers("active.confirmTitle"));
    expect(
      within(dialog).getByRole("button", { name: tUsers("active.deactivate") }),
    ).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: tUsers("active.deactivate") }));

    expect(await screen.findByText(tUsers("active.success"))).toBeInTheDocument();
    expect(patchCount).toBe(1);
  });

  it("opens the activate confirmation for an inactive row (S1, S5)", async () => {
    renderPage();
    await expectRows();
    const user = userEvent.setup();

    const row = rowOf("Grace Hopper");
    await user.click(within(row).getByRole("button", { name: tUsers("list.actions.activate") }));

    const dialog = screen.getByRole("alertdialog");
    expect(
      within(dialog).getByRole("button", { name: tUsers("active.activate") }),
    ).toBeInTheDocument();
  });

  it("blocks deactivating the session's own row with a clear message and no request (S3, S8)", async () => {
    let patchCount = 0;
    server.use(
      http.patch(`${USERS_URL}/u1/active`, () => {
        patchCount += 1;

        return HttpResponse.json(USERS[0]);
      }),
    );
    renderPage();
    await expectRows();
    const user = userEvent.setup();

    const row = rowOf("Ada Lovelace");
    await user.click(within(row).getByRole("button", { name: tUsers("list.actions.deactivate") }));

    expect(await screen.findByText(tUsers("active.selfBlocked"))).toBeInTheDocument();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(patchCount).toBe(0);
  });
});
