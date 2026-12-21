import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse, delay } from "msw";
import { setupServer } from "msw/node";
import { useState } from "react";
import { I18nextProvider } from "react-i18next";
import { toast } from "sonner";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import { Toaster } from "@/components/ui/sonner";
import { i18n } from "@/lib/i18n";
import { initialSessionState, sessionStore } from "@/lib/session/session-store";

import { RemoveTwoFactorDialog } from "./components/remove-two-factor-dialog";
import type { UserDTO } from "./types";

const USERS_URL = "https://test.invalid/admin/users";
const RESET_TWO_FACTOR_URL = `${USERS_URL}/u1/2fa`;

const tUsers = i18n.getFixedT(null, "users");

function buildUser(overrides: Partial<UserDTO> = {}): UserDTO {
  return {
    id: "u1",
    name: "Ada",
    lastName: "Lovelace",
    email: "ada@example.com",
    userName: "ada",
    role: "user",
    createdAt: "2024-06-01T10:00:00.000Z",
    updatedAt: "2024-06-01T10:00:00.000Z",
    isActive: true,
    lockedUntil: null,
    failedLoginAttempts: 0,
    emailVerified: true,
    hasPendingEmailChange: false,
    hasPendingPasswordReset: false,
    twoFactorEnabled: true,
    ...overrides,
  };
}

let deleteCount = 0;
let deleteBodyText: string | null = null;

const server = setupServer(
  http.delete(RESET_TWO_FACTOR_URL, async ({ request }) => {
    deleteCount += 1;
    deleteBodyText = await request.text();

    return HttpResponse.json({ twoFactorEnabled: false });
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
      id: "admin-1",
      email: "root@example.com",
      userName: "root",
      name: "Root",
      lastName: "Admin",
    },
    accessToken: "access-1",
    refreshToken: "refresh-1",
  });
});

afterEach(() => {
  toast.dismiss();
  server.resetHandlers();
  deleteCount = 0;
  deleteBodyText = null;
});

afterAll(() => {
  server.close();
});

function Host({ initialUser }: { initialUser: UserDTO }) {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setUser(initialUser);
          setOpen(true);
        }}
      >
        remove-trigger
      </button>
      <RemoveTwoFactorDialog
        user={user}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setUser(null);
          }
        }}
      />
    </>
  );
}

function renderHost(initialUser: UserDTO) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  const view = render(
    <QueryClientProvider client={client}>
      <I18nextProvider i18n={i18n}>
        <Host initialUser={initialUser} />
        <Toaster />
      </I18nextProvider>
    </QueryClientProvider>,
  );
  const user = userEvent.setup();

  return { user, ...view };
}

async function openDialog(initialUser: UserDTO) {
  const rendered = renderHost(initialUser);
  await rendered.user.click(screen.getByRole("button", { name: "remove-trigger" }));

  return rendered;
}

function confirmButton(): HTMLElement {
  return screen.getByRole("button", { name: tUsers("twoFactorReset.confirm") });
}

function passwordInput(): HTMLElement {
  return screen.getByLabelText(tUsers("twoFactorReset.passwordLabel"));
}

async function fillPassword(password: string) {
  const user = userEvent.setup();
  await user.type(passwordInput(), password);

  return user;
}

describe("remove two-factor dialog — the actor's password is mandatory (155 S3)", () => {
  it("keeps the confirmation disabled, with a visible reason, until the password is typed", async () => {
    await openDialog(buildUser());

    expect(confirmButton()).toBeDisabled();
    expect(screen.getByText(tUsers("twoFactorReset.passwordRequired"))).toBeInTheDocument();

    await fillPassword("S3cret!");

    expect(confirmButton()).toBeEnabled();
    expect(screen.queryByText(tUsers("twoFactorReset.passwordRequired"))).toBeNull();
    expect(deleteCount).toBe(0);
  });

  it("explains the effect and the notice email before anything is sent", async () => {
    await openDialog(buildUser());

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent(tUsers("twoFactorReset.title"));
    expect(dialog).toHaveTextContent(
      tUsers("twoFactorReset.description", { name: "Ada Lovelace" }),
    );
    expect(dialog).toHaveTextContent(tUsers("twoFactorReset.passwordHint"));
    expect(deleteCount).toBe(0);
  });
});

describe("remove two-factor dialog — the administrative DELETE (155 S2, S3)", () => {
  it("sends the acting administrator's password and never a code of the affected user", async () => {
    await openDialog(buildUser());

    const user = await fillPassword("S3cret!");
    expect(within(screen.getByRole("dialog")).queryByLabelText(/code/i)).toBeNull();
    await user.click(confirmButton());

    await waitFor(() => {
      expect(deleteCount).toBe(1);
    });
    expect(JSON.parse(deleteBodyText ?? "{}")).toEqual({ adminPassword: "S3cret!" });
  });

  it("disables the confirm button while the DELETE is in flight and sends it once", async () => {
    server.use(
      http.delete(RESET_TWO_FACTOR_URL, async () => {
        deleteCount += 1;
        await delay(200);

        return HttpResponse.json({ twoFactorEnabled: false });
      }),
    );
    const { user } = await openDialog(buildUser());
    await user.type(passwordInput(), "S3cret!");

    await user.click(confirmButton());
    const pending = screen.getByRole("button", { name: tUsers("twoFactorReset.removing") });
    expect(pending).toBeDisabled();
    await user.click(pending);

    await waitFor(() => {
      expect(deleteCount).toBe(1);
    });
  });

  it("refuses to close while the DELETE is in flight", async () => {
    server.use(
      http.delete(RESET_TWO_FACTOR_URL, async () => {
        deleteCount += 1;
        await delay(250);

        return HttpResponse.json({ twoFactorEnabled: false });
      }),
    );
    const { user } = await openDialog(buildUser());
    await user.type(passwordInput(), "S3cret!");

    await user.click(confirmButton());
    await user.keyboard("{Escape}");

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(deleteCount).toBe(1);
  });

  it("announces the notice email the API sends and closes (155 S4)", async () => {
    const { user } = await openDialog(buildUser());

    await user.type(passwordInput(), "S3cret!");
    await user.click(confirmButton());

    expect(
      await screen.findByText(tUsers("twoFactorReset.success", { name: "Ada Lovelace" })),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("resets the typed password when the dialog is dismissed", async () => {
    const { user } = await openDialog(buildUser());
    await user.type(passwordInput(), "S3cret!");

    await user.click(screen.getByRole("button", { name: tUsers("twoFactorReset.cancel") }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    await user.click(screen.getByRole("button", { name: "remove-trigger" }));

    expect(passwordInput()).toHaveValue("");
  });
});

describe("remove two-factor dialog — i18n error copy (155 S6)", () => {
  it("keeps the dialog open with its own copy when the administrator password is wrong", async () => {
    server.use(
      http.delete(RESET_TWO_FACTOR_URL, () =>
        HttpResponse.json({ message: "invalid credentials", code: "UA-AUTH-002" }, { status: 401 }),
      ),
    );

    const { user } = await openDialog(buildUser());
    await user.type(passwordInput(), "wrong");
    await user.click(confirmButton());

    expect(await screen.findByText(tUsers("twoFactorReset.errors.passwordInvalid"))).toBeVisible();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("shows the permission copy when the administrator lacks the dedicated permission", async () => {
    server.use(
      http.delete(RESET_TWO_FACTOR_URL, () =>
        HttpResponse.json({ message: "forbidden", code: "UA-SEC-002" }, { status: 403 }),
      ),
    );

    const { user } = await openDialog(buildUser());
    await user.type(passwordInput(), "S3cret!");
    await user.click(confirmButton());

    expect(await screen.findByText(tUsers("twoFactorReset.errors.permission"))).toBeVisible();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("shows its own factor-inactive copy instead of the enrollment one", async () => {
    server.use(
      http.delete(RESET_TWO_FACTOR_URL, () =>
        HttpResponse.json({ message: "no factor", code: "UA-AUTH-012" }, { status: 400 }),
      ),
    );

    const { user } = await openDialog(buildUser());
    await user.type(passwordInput(), "S3cret!");
    await user.click(confirmButton());

    expect(await screen.findByText(tUsers("twoFactorReset.notActive"))).toBeVisible();
  });

  it("shows the retry copy when the network drops", async () => {
    server.use(http.delete(RESET_TWO_FACTOR_URL, () => HttpResponse.error()));

    const { user } = await openDialog(buildUser());
    await user.type(passwordInput(), "S3cret!");
    await user.click(confirmButton());

    expect(await screen.findByText(tUsers("twoFactorReset.errors.network"))).toBeVisible();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("shows its own self-target copy when the API rejects the actor's own account", async () => {
    server.use(
      http.delete(RESET_TWO_FACTOR_URL, () =>
        HttpResponse.json({ message: "self target", code: "UA-AUTH-016" }, { status: 400 }),
      ),
    );

    const { user } = await openDialog(buildUser());
    await user.type(passwordInput(), "S3cret!");
    await user.click(confirmButton());

    expect(await screen.findByText(tUsers("twoFactorReset.errors.selfTarget"))).toBeVisible();
  });
});

describe("remove two-factor dialog — accessibility", () => {
  it("has no axe violations while open", async () => {
    const { container } = await openDialog(buildUser());

    expect(await axe(container)).toHaveNoViolations();
  });
});
