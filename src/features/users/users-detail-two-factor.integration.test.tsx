import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse, delay } from "msw";
import { setupServer } from "msw/node";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { toast } from "sonner";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { Toaster } from "@/components/ui/sonner";
import { permissionsQueryKey } from "@/features/authorization/hooks/use-permissions";
import { i18n } from "@/lib/i18n";
import { initialSessionState, sessionStore } from "@/lib/session/session-store";

import { userQueryKey } from "./hooks/use-user";
import { UsersDetailPage } from "./users-detail-page";

const USER_URL = "https://test.invalid/admin/users/u1";
const SESSIONS_URL = `${USER_URL}/sessions`;
const RESET_TWO_FACTOR_URL = `${USER_URL}/2fa`;
const AUDIT_LOGS_URL = "https://test.invalid/admin/audit-logs";

const ACTIVITY_AUDIT = {
  data: [],
  total: 0,
  page: 1,
  limit: 5,
  totalPages: 0,
};

const tUsers = i18n.getFixedT(null, "users");

const USER = {
  id: "u1",
  name: "Ada",
  lastName: "Lovelace",
  email: "ada@example.com",
  userName: "ada",
  role: "admin",
  createdAt: "2024-06-01T10:00:00.000Z",
  updatedAt: "2024-06-02T10:00:00.000Z",
  isActive: true,
  lockedUntil: null,
  failedLoginAttempts: 0,
  emailVerified: true,
  hasPendingEmailChange: false,
  hasPendingPasswordReset: false,
  twoFactorEnabled: true,
};

const ADMIN_PROFILE = {
  id: "admin-1",
  name: "Root",
  lastName: "Admin",
  email: "root@example.com",
  role: "admin",
  permissions: ["*"],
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

let getUserCount = 0;
let deleteCount = 0;
let deleteBodyText: string | null = null;

const server = setupServer(
  http.get(USER_URL, () => {
    getUserCount += 1;

    return HttpResponse.json(USER);
  }),
  http.get(SESSIONS_URL, () => HttpResponse.json([])),
  http.get(AUDIT_LOGS_URL, () => HttpResponse.json(ACTIVITY_AUDIT)),
  http.delete(RESET_TWO_FACTOR_URL, async ({ request }) => {
    deleteCount += 1;
    deleteBodyText = await request.text();

    return HttpResponse.json({ twoFactorEnabled: false });
  }),
);

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
  window.Image = LoadedAvatarImage as unknown as typeof Image;
});

function startSessionAs(userId: string) {
  sessionStore.setState(initialSessionState);
  sessionStore.getState().startSession({
    user: {
      id: userId,
      email: `${userId}@example.com`,
      userName: userId,
      name: "Root",
      lastName: "Admin",
    },
    accessToken: "access-1",
    refreshToken: "refresh-1",
  });
}

beforeEach(() => {
  window.localStorage.clear();
  startSessionAs("admin-1");
});

afterEach(() => {
  toast.dismiss();
  server.resetHandlers();
  getUserCount = 0;
  deleteCount = 0;
  deleteBodyText = null;
});

afterAll(() => {
  server.close();
  window.Image = RealImage;
});

function renderPage(permissions: readonly string[] = ["*"]) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(permissionsQueryKey, { ...ADMIN_PROFILE, permissions: [...permissions] });

  const view = render(
    <QueryClientProvider client={client}>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={["/app/users/u1"]}>
          <Routes>
            <Route path="/app/users/:id" element={<UsersDetailPage />} />
            <Route path="/app/users" element={<p>users-list</p>} />
          </Routes>
          <Toaster />
        </MemoryRouter>
      </I18nextProvider>
    </QueryClientProvider>,
  );

  return { client, ...view };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function removeRowOrNull(): HTMLElement | null {
  return screen.queryByRole("button", {
    name: new RegExp(`^${escapeRegExp(tUsers("detail.adminActions.removeSecondFactor"))} `),
  });
}

function removeRow(): HTMLElement {
  const row = removeRowOrNull();
  if (row === null) {
    throw new Error("the remove-second-factor row is not rendered");
  }

  return row;
}

function secondFactorRow(): HTMLElement {
  return screen
    .getByText(tUsers("detail.accountStatus.secondFactor"))
    .closest("div") as HTMLElement;
}

describe("user detail — second-factor state (155 S1)", () => {
  it("shows the active state parsed from the detail payload", async () => {
    renderPage();

    await screen.findByText("Ada Lovelace");
    expect(secondFactorRow()).toHaveTextContent(tUsers("detail.accountStatus.secondFactorActive"));
  });

  it("shows the inactive state when the payload says the factor is off", async () => {
    server.use(http.get(USER_URL, () => HttpResponse.json({ ...USER, twoFactorEnabled: false })));
    renderPage();

    await screen.findByText("Ada Lovelace");
    await waitFor(() => {
      expect(secondFactorRow()).toHaveTextContent(
        tUsers("detail.accountStatus.secondFactorInactive"),
      );
    });
  });
});

describe("user detail — the remove action and its permission (155 S2)", () => {
  it("hides the action without the dedicated permission", async () => {
    renderPage(["user:read"]);

    await screen.findByText("Ada Lovelace");
    expect(removeRowOrNull()).toBeNull();
  });

  it("offers the action with the dedicated permission", async () => {
    renderPage(["user:two-factor-reset"]);

    await screen.findByText("Ada Lovelace");
    expect(removeRow()).toBeEnabled();
  });
});

describe("user detail — the action is disabled with a visible reason (155 S5)", () => {
  it("blocks the administrator's own account", async () => {
    startSessionAs("u1");
    renderPage();

    await screen.findByText("Ada Lovelace");
    expect(removeRow()).toBeDisabled();
    expect(screen.getByText(tUsers("twoFactorReset.selfBlocked"))).toBeVisible();
  });

  it("blocks a target without an active second factor", async () => {
    server.use(http.get(USER_URL, () => HttpResponse.json({ ...USER, twoFactorEnabled: false })));
    renderPage();

    await screen.findByText("Ada Lovelace");
    await waitFor(() => {
      expect(removeRow()).toBeDisabled();
    });
    expect(screen.getByText(tUsers("twoFactorReset.notActive"))).toBeVisible();
  });

  it("treats a payload without twoFactorEnabled as inactive", async () => {
    const { twoFactorEnabled: _omitted, ...withoutFactor } = USER;
    server.use(http.get(USER_URL, () => HttpResponse.json(withoutFactor)));
    renderPage();

    await screen.findByText("Ada Lovelace");
    await waitFor(() => {
      expect(secondFactorRow()).toHaveTextContent(
        tUsers("detail.accountStatus.secondFactorInactive"),
      );
    });
    expect(removeRow()).toBeDisabled();
    expect(screen.getByText(tUsers("twoFactorReset.notActive"))).toBeVisible();
  });
});

describe("user detail — full removal flow (155 S2, S4, S8)", () => {
  it("removes the factor, flips the detail state without a reload and announces the notice email", async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findByText("Ada Lovelace");
    expect(getUserCount).toBe(1);

    await user.click(removeRow());
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent(tUsers("twoFactorReset.title"));

    await user.type(
      within(dialog).getByLabelText(tUsers("twoFactorReset.passwordLabel")),
      "S3cret!",
    );
    await user.click(
      within(dialog).getByRole("button", { name: tUsers("twoFactorReset.confirm") }),
    );

    await waitFor(() => {
      expect(deleteCount).toBe(1);
    });
    expect(JSON.parse(deleteBodyText ?? "{}")).toEqual({ adminPassword: "S3cret!" });
    expect(
      await screen.findByText(tUsers("twoFactorReset.success", { name: "Ada Lovelace" })),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(secondFactorRow()).toHaveTextContent(
        tUsers("detail.accountStatus.secondFactorInactive"),
      );
    });
    expect(getUserCount).toBe(1);
    expect(removeRow()).toBeDisabled();
  });

  it("keeps the inactive state when a detail refetch resolves after the removal", async () => {
    const user = userEvent.setup();
    let calls = 0;
    server.use(
      http.get(USER_URL, async () => {
        calls += 1;
        if (calls > 1) {
          await delay(300);
        }

        return HttpResponse.json(USER);
      }),
    );
    const { client } = renderPage();

    await screen.findByText("Ada Lovelace");
    void client.invalidateQueries({ queryKey: userQueryKey("u1") });

    await user.click(removeRow());
    const dialog = screen.getByRole("dialog");
    await user.type(
      within(dialog).getByLabelText(tUsers("twoFactorReset.passwordLabel")),
      "S3cret!",
    );
    await user.click(
      within(dialog).getByRole("button", { name: tUsers("twoFactorReset.confirm") }),
    );

    await waitFor(() => {
      expect(deleteCount).toBe(1);
    });
    await waitFor(() => {
      expect(secondFactorRow()).toHaveTextContent(
        tUsers("detail.accountStatus.secondFactorInactive"),
      );
    });
    await delay(400);
    expect(secondFactorRow()).toHaveTextContent(
      tUsers("detail.accountStatus.secondFactorInactive"),
    );
    expect(removeRow()).toBeDisabled();
  });

  it("reconciles the detail state when the DELETE fails on the network after the server applied it", async () => {
    let removed = false;
    server.use(
      http.get(USER_URL, () => HttpResponse.json({ ...USER, twoFactorEnabled: !removed })),
      http.delete(RESET_TWO_FACTOR_URL, () => {
        removed = true;

        return HttpResponse.error();
      }),
    );
    const user = userEvent.setup();
    renderPage();

    await screen.findByText("Ada Lovelace");
    await user.click(removeRow());
    const dialog = screen.getByRole("dialog");
    await user.type(
      within(dialog).getByLabelText(tUsers("twoFactorReset.passwordLabel")),
      "S3cret!",
    );
    await user.click(
      within(dialog).getByRole("button", { name: tUsers("twoFactorReset.confirm") }),
    );

    expect(await screen.findByText(tUsers("twoFactorReset.errors.network"))).toBeVisible();
    await waitFor(() => {
      expect(secondFactorRow()).toHaveTextContent(
        tUsers("detail.accountStatus.secondFactorInactive"),
      );
    });
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: tUsers("twoFactorReset.cancel"),
      }),
    );
    await waitFor(() => {
      expect(removeRow()).toBeDisabled();
    });
  });

  it("marks the factor inactive without a refetch when the API reports it is already gone", async () => {
    server.use(
      http.delete(RESET_TWO_FACTOR_URL, () =>
        HttpResponse.json({ message: "no factor", code: "UA-AUTH-012" }, { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderPage();

    await screen.findByText("Ada Lovelace");
    expect(getUserCount).toBe(1);
    await user.click(removeRow());
    const dialog = screen.getByRole("dialog");
    await user.type(
      within(dialog).getByLabelText(tUsers("twoFactorReset.passwordLabel")),
      "S3cret!",
    );
    await user.click(
      within(dialog).getByRole("button", { name: tUsers("twoFactorReset.confirm") }),
    );

    expect(await within(dialog).findByText(tUsers("twoFactorReset.notActive"))).toBeVisible();
    await waitFor(() => {
      expect(secondFactorRow()).toHaveTextContent(
        tUsers("detail.accountStatus.secondFactorInactive"),
      );
    });
    expect(getUserCount).toBe(1);
    await user.click(within(dialog).getByRole("button", { name: tUsers("twoFactorReset.cancel") }));
    await waitFor(() => {
      expect(removeRow()).toBeDisabled();
    });
  });

  it("reconciles the detail when a server error leaves the removal outcome unknown", async () => {
    let removed = false;
    server.use(
      http.get(USER_URL, () => HttpResponse.json({ ...USER, twoFactorEnabled: !removed })),
      http.delete(RESET_TWO_FACTOR_URL, () => {
        removed = true;

        return HttpResponse.json({ message: "boom" }, { status: 502 });
      }),
    );
    const user = userEvent.setup();
    renderPage();

    await screen.findByText("Ada Lovelace");
    await user.click(removeRow());
    const dialog = screen.getByRole("dialog");
    await user.type(
      within(dialog).getByLabelText(tUsers("twoFactorReset.passwordLabel")),
      "S3cret!",
    );
    await user.click(
      within(dialog).getByRole("button", { name: tUsers("twoFactorReset.confirm") }),
    );

    await waitFor(() => {
      expect(secondFactorRow()).toHaveTextContent(
        tUsers("detail.accountStatus.secondFactorInactive"),
      );
    });
    await user.click(within(dialog).getByRole("button", { name: tUsers("twoFactorReset.cancel") }));
    await waitFor(() => {
      expect(removeRow()).toBeDisabled();
    });
  });
});
