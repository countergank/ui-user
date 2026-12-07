import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse, delay } from "msw";
import { setupServer } from "msw/node";
import { I18nextProvider } from "react-i18next";
import { toast } from "sonner";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import { Toaster } from "@/components/ui/sonner";
import { i18n } from "@/lib/i18n";
import { initialSessionState, sessionStore } from "@/lib/session/session-store";

import { TwoFactorCard } from "./two-factor-card";

const ENROLL_URL = "https://test.invalid/auth/2fa/enroll";
const ACTIVATE_URL = "https://test.invalid/auth/2fa/activate";
const REFRESH_URL = "https://test.invalid/auth/refresh";
const ME_URL = "https://test.invalid/auth/me";
const REGENERATE_URL = "https://test.invalid/auth/2fa/recovery-codes/regenerate";
const DISABLE_URL = "https://test.invalid/auth/2fa/disable";

const t = i18n.getFixedT(null, "profile");
const tCommon = i18n.getFixedT(null, "common");

const ENROLLMENT = {
  secret: "JBSWY3DPEHPK3PXP",
  otpauthUrl: "otpauth://totp/Countergank:mcabrera?secret=JBSWY3DPEHPK3PXP",
};

const RECOVERY_CODES = ["A2C4D6E8F9", "G7HJ9KM2NP", "QRTVWXYZ23"];

const NEW_RECOVERY_CODES = ["QW34RTY6F9", "ASD8FGH2JK", "ZXCVBNM1QW"];

const ME_RESPONSE = {
  id: "u1",
  name: "Martina",
  lastName: "Cabrera",
  email: "mcabrera@countergank.com",
  role: "user",
  permissions: [],
  avatarUrl: null,
  recoveryCodesRemaining: 0,
};

let enrollCount = 0;
let activateCount = 0;
let activateBody: { code?: string } | null = null;
let disableCount = 0;
let disableBody: unknown = null;

const server = setupServer(
  http.get(ME_URL, () => HttpResponse.json(ME_RESPONSE)),
  http.post(REFRESH_URL, () =>
    HttpResponse.json({ accessToken: "access-2", refreshToken: "refresh-2" }),
  ),
  http.post(ENROLL_URL, () => {
    enrollCount += 1;

    return HttpResponse.json(ENROLLMENT);
  }),
  http.post(ACTIVATE_URL, async ({ request }) => {
    activateCount += 1;
    activateBody = (await request.json()) as { code?: string };

    return HttpResponse.json({ twoFactorEnabled: true, recoveryCodes: RECOVERY_CODES });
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
      email: "mcabrera@countergank.com",
      userName: "mcabrera",
      name: "Martina",
      lastName: "Cabrera",
    },
    accessToken: "access-1",
    refreshToken: "refresh-1",
  });
});

afterEach(() => {
  toast.dismiss();
  server.resetHandlers();
  enrollCount = 0;
  activateCount = 0;
  activateBody = null;
  disableCount = 0;
  disableBody = null;
  sessionStore.setState(initialSessionState);
});

afterAll(() => {
  server.close();
});

function renderWithClient(client: QueryClient) {
  return render(
    <QueryClientProvider client={client}>
      <I18nextProvider i18n={i18n}>
        <TwoFactorCard />
        <Toaster />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

function renderCard() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  const rendered = renderWithClient(client);

  return { container: rendered.container, unmount: rendered.unmount, client };
}

async function clickEnrollOffer(user = userEvent.setup()) {
  await user.click(await screen.findByRole("button", { name: t("twoFactor.actions.enroll") }));
}

async function enroll(user = userEvent.setup()) {
  await clickEnrollOffer(user);
  expect(await screen.findByText(ENROLLMENT.secret)).toBeInTheDocument();
}

async function goToConfirmStep(user: ReturnType<typeof userEvent.setup>) {
  if (screen.queryByLabelText(t("twoFactor.fields.code")) !== null) {
    return;
  }

  await user.click(screen.getByRole("button", { name: t("twoFactor.actions.continue") }));
}

async function submitCode(user: ReturnType<typeof userEvent.setup>, code: string) {
  await goToConfirmStep(user);
  await user.type(screen.getByLabelText(t("twoFactor.fields.code")), code);
  await user.click(screen.getByRole("button", { name: t("twoFactor.actions.activate") }));
}

describe("TwoFactorCard", () => {
  it("does not enroll on mount and starts only from the explicit enrollment action", async () => {
    const { container } = renderCard();

    expect(
      await screen.findByRole("button", { name: t("twoFactor.actions.enroll") }),
    ).toBeInTheDocument();
    expect(enrollCount).toBe(0);
    expect(screen.queryByText(ENROLLMENT.secret)).toBeNull();
    expect(screen.queryByTestId("two-factor-qr")).toBeNull();

    await enroll();

    const qr = screen.getByTestId("two-factor-qr");
    expect(qr).toHaveAttribute("role", "img");
    expect(qr.getAttribute("aria-label")).toBe(t("twoFactor.qrLabel"));
    expect(qr.querySelector("svg")).not.toBeNull();
    expect(screen.getByText(t("twoFactor.qrHint"))).toBeInTheDocument();
    expect(screen.getByText(t("twoFactor.secretLabel"))).toBeInTheDocument();
    expect(screen.getByText(t("twoFactor.secretWarning"))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: t("twoFactor.copy") })).toBeInTheDocument();
    expect(screen.getByText(t("twoFactor.steps.scan"))).toBeInTheDocument();
    expect(screen.getByText(t("twoFactor.steps.confirm"))).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: t("twoFactor.actions.continue") }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText(t("twoFactor.fields.code"))).toBeNull();
    expect(enrollCount).toBe(1);
    expect(container.querySelector('[data-testid="two-factor-qr"] svg path')).not.toBeNull();
  });

  it("moves to the confirm step and back keeping the enrollment", async () => {
    renderCard();
    const user = userEvent.setup();

    await enroll();
    await goToConfirmStep(user);

    expect(screen.getByLabelText(t("twoFactor.fields.code"))).toBeEnabled();
    expect(screen.queryByTestId("two-factor-qr")).toBeNull();

    await user.click(screen.getByRole("button", { name: t("twoFactor.actions.back") }));

    expect(screen.getByTestId("two-factor-qr")).toBeInTheDocument();
    expect(screen.getByText(ENROLLMENT.secret)).toBeInTheDocument();
    expect(screen.queryByLabelText(t("twoFactor.fields.code"))).toBeNull();
    expect(enrollCount).toBe(1);
  });

  it("copies the secret to the clipboard", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(() => Promise.resolve());
    const originalClipboard = navigator.clipboard;
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    try {
      renderCard();

      await enroll(user);
      await user.click(screen.getByRole("button", { name: t("twoFactor.copy") }));

      expect(writeText).toHaveBeenCalledWith(ENROLLMENT.secret);
      expect(
        await screen.findByRole("button", { name: t("twoFactor.copied") }),
      ).toBeInTheDocument();
    } finally {
      Object.defineProperty(navigator, "clipboard", {
        value: originalClipboard,
        configurable: true,
      });
    }
  });

  it("activates with the 6-digit code and shows the activated state after the saved gate", async () => {
    renderCard();
    const user = userEvent.setup();

    await enroll();
    await submitCode(user, "123456");

    expect(await screen.findByTestId("recovery-codes-view")).toBeInTheDocument();
    expect(activateCount).toBe(1);
    expect(activateBody).toEqual({ code: "123456" });

    await user.click(screen.getByLabelText(t("twoFactor.recovery.savedLabel")));
    await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.continue") }));

    expect(await screen.findByText(t("twoFactor.activated"))).toBeInTheDocument();
    expect(screen.queryByTestId("two-factor-qr")).toBeNull();
    expect(screen.queryByLabelText(t("twoFactor.fields.code"))).toBeNull();
  });

  it("shows the catalog copy for an invalid code and stays retryable", async () => {
    server.use(
      http.post(ACTIVATE_URL, () => {
        activateCount += 1;

        return HttpResponse.json(
          { statusCode: 401, code: "UA-AUTH-013", message: "invalid code" },
          { status: 401 },
        );
      }),
    );
    renderCard();
    const user = userEvent.setup();

    await enroll();
    await submitCode(user, "999999");

    expect(await screen.findByTestId("two-factor-activate-error")).toHaveTextContent(
      tCommon("error.ua.UA-AUTH-013"),
    );
    expect(screen.queryByText(t("twoFactor.activated"))).toBeNull();

    server.use(
      http.post(ACTIVATE_URL, async ({ request }) => {
        activateCount += 1;
        activateBody = (await request.json()) as { code?: string };

        return HttpResponse.json({ twoFactorEnabled: true, recoveryCodes: RECOVERY_CODES });
      }),
    );
    const code = screen.getByLabelText(t("twoFactor.fields.code"));
    await user.clear(code);
    await submitCode(user, "123456");

    expect(await screen.findByTestId("recovery-codes-view")).toBeInTheDocument();
    await user.click(screen.getByLabelText(t("twoFactor.recovery.savedLabel")));
    await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.continue") }));

    expect(await screen.findByText(t("twoFactor.activated"))).toBeInTheDocument();
    expect(screen.queryByTestId("two-factor-activate-error")).toBeNull();
  });

  it("offers re-enrollment when the activation budget is exhausted", async () => {
    server.use(
      http.post(ACTIVATE_URL, () => {
        activateCount += 1;

        return HttpResponse.json(
          { statusCode: 400, code: "UA-AUTH-012", message: "no pending enrollment" },
          { status: 400 },
        );
      }),
    );
    renderCard();
    const user = userEvent.setup();

    await enroll();
    await submitCode(user, "123456");

    expect(await screen.findByText(tCommon("error.ua.UA-AUTH-012"))).toBeInTheDocument();
    expect(screen.getByText(t("twoFactor.reenrollHint"))).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: t("twoFactor.actions.reenroll") }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText(t("twoFactor.fields.code"))).toBeNull();
    expect(activateCount).toBe(1);

    await user.click(screen.getByRole("button", { name: t("twoFactor.actions.reenroll") }));

    expect(await screen.findByText(ENROLLMENT.secret)).toBeInTheDocument();
    expect(enrollCount).toBe(2);
    expect(screen.queryByText(tCommon("error.ua.UA-AUTH-012"))).toBeNull();
  });

  it("rejects a non-6-digit code client-side before any network traffic", async () => {
    renderCard();
    const user = userEvent.setup();

    await enroll();
    await submitCode(user, "12");

    expect(await screen.findByText(t("twoFactor.errors.codeInvalid"))).toBeInTheDocument();
    expect(activateCount).toBe(0);
    expect(activateBody).toBeNull();
  });

  it("surfaces an enrollment failure as an inline catalog error", async () => {
    server.use(
      http.post(ENROLL_URL, () =>
        HttpResponse.json({ statusCode: 500, message: "boom" }, { status: 500 }),
      ),
    );
    renderCard();
    const user = userEvent.setup();

    await clickEnrollOffer(user);

    expect(await screen.findByTestId("two-factor-enroll-error")).toHaveTextContent(
      tCommon("error.family.server"),
    );
    expect(screen.queryByText(ENROLLMENT.secret)).toBeNull();

    server.use(
      http.post(ENROLL_URL, () => {
        enrollCount += 1;

        return HttpResponse.json(ENROLLMENT);
      }),
    );
    await user.click(screen.getByRole("button", { name: t("twoFactor.actions.retry") }));

    expect(await screen.findByText(ENROLLMENT.secret)).toBeInTheDocument();
  });

  it("never offers the enrollment when the second factor is already active", async () => {
    server.use(
      http.get(ME_URL, () =>
        HttpResponse.json({ ...ME_RESPONSE, twoFactorEnabled: true, recoveryCodesRemaining: 10 }),
      ),
    );
    renderCard();

    expect(await screen.findByText(t("twoFactor.activated"))).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t("twoFactor.actions.enroll") })).toBeNull();
    expect(screen.queryByTestId("two-factor-qr")).toBeNull();
    expect(enrollCount).toBe(0);
  });

  it("withholds the enrollment offer and offers a state retry when the state cannot be loaded", async () => {
    server.use(
      http.get(ME_URL, () =>
        HttpResponse.json({ statusCode: 500, message: "boom" }, { status: 500 }),
      ),
    );
    renderCard();
    const user = userEvent.setup();

    expect(await screen.findByText(t("twoFactor.stateUnavailable"))).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t("twoFactor.actions.enroll") })).toBeNull();
    expect(screen.queryByText(t("twoFactor.activated"))).toBeNull();
    expect(enrollCount).toBe(0);

    server.use(http.get(ME_URL, () => HttpResponse.json(ME_RESPONSE)));
    await user.click(screen.getByRole("button", { name: t("twoFactor.actions.retry") }));

    expect(
      await screen.findByRole("button", { name: t("twoFactor.actions.enroll") }),
    ).toBeInTheDocument();
    expect(screen.queryByText(t("twoFactor.stateUnavailable"))).toBeNull();
    expect(enrollCount).toBe(0);
  });

  it("shows the state loader and withholds the offer while the state is in flight", async () => {
    server.use(
      http.get(ME_URL, async () => {
        await delay(80);

        return HttpResponse.json(ME_RESPONSE);
      }),
    );
    renderCard();

    expect(await screen.findByText(t("twoFactor.actions.checkingState"))).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t("twoFactor.actions.enroll") })).toBeNull();
    expect(enrollCount).toBe(0);

    expect(
      await screen.findByRole("button", { name: t("twoFactor.actions.enroll") }),
    ).toBeInTheDocument();
    expect(screen.queryByText(t("twoFactor.actions.checkingState"))).toBeNull();
  });

  it("shows the setup loader and withholds the offer while the enrollment is in flight", async () => {
    server.use(
      http.post(ENROLL_URL, async () => {
        enrollCount += 1;
        await delay(80);

        return HttpResponse.json(ENROLLMENT);
      }),
    );
    renderCard();
    const user = userEvent.setup();

    await clickEnrollOffer(user);

    expect(await screen.findByText(t("twoFactor.actions.enrolling"))).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t("twoFactor.actions.enroll") })).toBeNull();

    expect(await screen.findByText(ENROLLMENT.secret)).toBeInTheDocument();
  });

  it("keeps the activated state across a remount instead of offering the enrollment again", async () => {
    const user = userEvent.setup();
    const first = renderCard();

    await enroll(user);

    server.use(
      http.get(ME_URL, () =>
        HttpResponse.json({ statusCode: 500, message: "boom" }, { status: 500 }),
      ),
    );

    await submitCode(user, "123456");
    await screen.findByTestId("recovery-codes-view");
    await user.click(screen.getByLabelText(t("twoFactor.recovery.savedLabel")));
    await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.continue") }));
    expect(await screen.findByText(t("twoFactor.activated"))).toBeInTheDocument();

    first.unmount();
    renderWithClient(first.client);

    expect(await screen.findByText(t("twoFactor.activated"))).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t("twoFactor.actions.enroll") })).toBeNull();
    expect(enrollCount).toBe(1);
  });

  it("has no axe violations in both enrollment steps", async () => {
    const { container } = renderCard();
    const user = userEvent.setup();

    await enroll();

    expect(await axe(container)).toHaveNoViolations();

    await goToConfirmStep(user);

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("TwoFactorCard recovery codes", () => {
  it("treats UA-AUTH-015 as an already-active second factor instead of an enrollment error", async () => {
    server.use(
      http.get(ME_URL, () => HttpResponse.json({ ...ME_RESPONSE, recoveryCodesRemaining: 10 })),
      http.post(ENROLL_URL, () =>
        HttpResponse.json(
          { statusCode: 409, code: "UA-AUTH-015", message: "already active" },
          { status: 409 },
        ),
      ),
    );
    renderCard();

    await clickEnrollOffer();

    expect(await screen.findByText(t("twoFactor.activated"))).toBeInTheDocument();
    expect(screen.queryByTestId("two-factor-enroll-error")).toBeNull();
    expect(screen.queryByRole("button", { name: t("twoFactor.actions.retry") })).toBeNull();
    expect(
      await screen.findByText(t("twoFactor.recovery.remaining", { count: 10 })),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: t("twoFactor.recovery.regenerate") }),
    ).toBeInTheDocument();
  });

  it("offers regeneration to an active second factor with no codes left", async () => {
    server.use(
      http.get(ME_URL, () => HttpResponse.json({ ...ME_RESPONSE, recoveryCodesRemaining: 0 })),
      http.post(ENROLL_URL, () =>
        HttpResponse.json(
          { statusCode: 409, code: "UA-AUTH-015", message: "already active" },
          { status: 409 },
        ),
      ),
    );
    renderCard();

    await clickEnrollOffer();

    expect(await screen.findByText(t("twoFactor.activated"))).toBeInTheDocument();
    expect(screen.getByText(t("twoFactor.recovery.remaining", { count: 0 }))).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: t("twoFactor.recovery.regenerate") }),
    ).toBeInTheDocument();
  });
  it("shows the recovery codes once after activation and gates closing on the saved confirmation", async () => {
    renderCard();
    const user = userEvent.setup();

    await enroll();
    await submitCode(user, "123456");

    expect(await screen.findByTestId("recovery-codes-view")).toBeInTheDocument();
    expect(screen.getByText(t("twoFactor.recovery.title"))).toBeInTheDocument();
    expect(screen.getByText(t("twoFactor.recovery.warning"))).toBeInTheDocument();
    for (const code of RECOVERY_CODES) {
      expect(screen.getByText(code)).toBeInTheDocument();
    }

    const continueButton = screen.getByRole("button", {
      name: t("twoFactor.recovery.continue"),
    });
    expect(continueButton).toBeDisabled();

    await user.click(screen.getByLabelText(t("twoFactor.recovery.savedLabel")));
    expect(continueButton).toBeEnabled();

    await user.click(continueButton);

    expect(await screen.findByText(t("twoFactor.activated"))).toBeInTheDocument();
    for (const code of RECOVERY_CODES) {
      expect(screen.queryByText(code)).toBeNull();
    }
  });

  it("copies one code and the whole set to the clipboard", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(() => Promise.resolve());
    const originalClipboard = navigator.clipboard;
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    try {
      renderCard();

      await enroll(user);
      await submitCode(user, "123456");
      await screen.findByTestId("recovery-codes-view");

      await user.click(
        screen.getByRole("button", {
          name: `${t("twoFactor.recovery.copyCode")} ${RECOVERY_CODES[0]}`,
        }),
      );
      expect(writeText).toHaveBeenCalledWith(RECOVERY_CODES[0]);
      expect(
        await screen.findByRole("button", {
          name: `${t("twoFactor.recovery.copied")} ${RECOVERY_CODES[0]}`,
        }),
      ).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.copyAll") }));
      expect(writeText).toHaveBeenCalledWith(RECOVERY_CODES.join("\n"));
      expect(
        await screen.findAllByRole("button", { name: t("twoFactor.recovery.copied") }),
      ).not.toHaveLength(0);
    } finally {
      Object.defineProperty(navigator, "clipboard", {
        value: originalClipboard,
        configurable: true,
      });
    }
  });

  it("shows the remaining count once the second factor is active", async () => {
    server.use(
      http.get(ME_URL, () =>
        HttpResponse.json({
          ...ME_RESPONSE,
          recoveryCodesRemaining: activateCount > 0 ? 10 : 0,
        }),
      ),
    );
    renderCard();
    const user = userEvent.setup();

    await enroll();
    await submitCode(user, "123456");

    expect(await screen.findByTestId("recovery-codes-view")).toBeInTheDocument();
    await user.click(screen.getByLabelText(t("twoFactor.recovery.savedLabel")));
    await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.continue") }));

    expect(await screen.findByText(t("twoFactor.activated"))).toBeInTheDocument();
    expect(
      await screen.findByText(t("twoFactor.recovery.remaining", { count: 10 })),
    ).toBeInTheDocument();
  });

  it("regenerates the set with the current password and shows the new codes once", async () => {
    server.use(
      http.get(ME_URL, () => HttpResponse.json({ ...ME_RESPONSE, recoveryCodesRemaining: 3 })),
    );
    let regenerateBody: unknown = null;
    server.use(
      http.post(REGENERATE_URL, async ({ request }) => {
        regenerateBody = await request.json();
        return HttpResponse.json({ recoveryCodes: NEW_RECOVERY_CODES });
      }),
    );
    renderCard();
    const user = userEvent.setup();

    expect(
      await screen.findByText(t("twoFactor.recovery.remaining", { count: 3 })),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.regenerate") }));

    const passwordField = await screen.findByLabelText(
      t("twoFactor.recovery.confirm.passwordLabel"),
    );
    expect(screen.getByText(t("twoFactor.recovery.confirm.description"))).toBeInTheDocument();

    await user.type(passwordField, "S3cret@2026");
    await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.confirm.action") }));

    expect(await screen.findByTestId("recovery-codes-view")).toBeInTheDocument();
    for (const code of NEW_RECOVERY_CODES) {
      expect(screen.getByText(code)).toBeInTheDocument();
    }
    expect(regenerateBody).toEqual({ currentPassword: "S3cret@2026" });

    await user.click(screen.getByLabelText(t("twoFactor.recovery.savedLabel")));
    await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.continue") }));

    expect(
      await screen.findByText(t("twoFactor.recovery.remaining", { count: 3 })),
    ).toBeInTheDocument();
  });

  it("keeps the regenerate dialog open with the catalog error on a wrong password", async () => {
    server.use(
      http.get(ME_URL, () => HttpResponse.json({ ...ME_RESPONSE, recoveryCodesRemaining: 3 })),
      http.post(REGENERATE_URL, () =>
        HttpResponse.json(
          { statusCode: 401, code: "UA-AUTH-002", message: "invalid credentials" },
          { status: 401 },
        ),
      ),
    );
    renderCard();
    const user = userEvent.setup();

    await screen.findByText(t("twoFactor.recovery.remaining", { count: 3 }));
    await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.regenerate") }));

    await user.type(
      await screen.findByLabelText(t("twoFactor.recovery.confirm.passwordLabel")),
      "WrongPassword1",
    );
    await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.confirm.action") }));

    expect(await screen.findByText(tCommon("error.ua.UA-AUTH-002"))).toBeInTheDocument();
    expect(
      screen.getByLabelText(t("twoFactor.recovery.confirm.passwordLabel")),
    ).toBeInTheDocument();
  });

  it("clears the stale regenerate error when the dialog reopens", async () => {
    server.use(
      http.get(ME_URL, () => HttpResponse.json({ ...ME_RESPONSE, recoveryCodesRemaining: 3 })),
      http.post(REGENERATE_URL, () =>
        HttpResponse.json(
          { statusCode: 401, code: "UA-AUTH-002", message: "invalid credentials" },
          { status: 401 },
        ),
      ),
    );
    renderCard();
    const user = userEvent.setup();

    await screen.findByText(t("twoFactor.recovery.remaining", { count: 3 }));
    await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.regenerate") }));

    await user.type(
      await screen.findByLabelText(t("twoFactor.recovery.confirm.passwordLabel")),
      "WrongPassword1",
    );
    await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.confirm.action") }));

    expect(await screen.findByText(tCommon("error.ua.UA-AUTH-002"))).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.confirm.cancel") }));
    await user.click(screen.getByRole("button", { name: t("twoFactor.recovery.regenerate") }));

    expect(await screen.findByLabelText(t("twoFactor.recovery.confirm.passwordLabel"))).toHaveValue(
      "",
    );
    expect(screen.queryByText(tCommon("error.ua.UA-AUTH-002"))).toBeNull();
  });
});

describe("TwoFactorCard second factor disable", () => {
  function activeMe() {
    server.use(
      http.get(ME_URL, () =>
        HttpResponse.json({
          ...ME_RESPONSE,
          twoFactorEnabled: disableCount === 0,
          recoveryCodesRemaining: disableCount === 0 ? 10 : 0,
        }),
      ),
    );
  }

  it("shows the second factor state from /auth/me", async () => {
    renderCard();

    expect(await screen.findByTestId("two-factor-status")).toHaveTextContent(
      t("twoFactor.status.inactive"),
    );
  });

  it("shows the active state from /auth/me", async () => {
    activeMe();
    renderCard();

    expect(await screen.findByTestId("two-factor-status")).toHaveTextContent(
      t("twoFactor.status.active"),
    );
  });

  it("disables the second factor with the current password and a recovery code", async () => {
    activeMe();
    server.use(
      http.post(DISABLE_URL, async ({ request }) => {
        disableCount += 1;
        disableBody = await request.json();

        return HttpResponse.json({ twoFactorEnabled: false });
      }),
    );
    renderCard();
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: t("twoFactor.disable.action") }));

    expect(await screen.findByText(t("twoFactor.disable.description"))).toBeInTheDocument();
    await user.type(screen.getByLabelText(t("twoFactor.disable.passwordLabel")), "S3cret@2026");
    await user.type(screen.getByLabelText(t("twoFactor.disable.codeLabel")), "a2c4d6e8f9");
    await user.click(screen.getByRole("button", { name: t("twoFactor.disable.confirm") }));

    expect(await screen.findByTestId("two-factor-status")).toHaveTextContent(
      t("twoFactor.status.inactive"),
    );
    expect(disableBody).toEqual({ currentPassword: "S3cret@2026", code: "a2c4d6e8f9" });
    expect(screen.getByText(t("twoFactor.disable.emailNotice"))).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t("twoFactor.disable.action") })).toBeNull();
  });

  it("keeps the disable dialog open with the catalog copy on a wrong password", async () => {
    activeMe();
    server.use(
      http.post(DISABLE_URL, () =>
        HttpResponse.json(
          { statusCode: 401, code: "UA-AUTH-002", message: "invalid credentials" },
          { status: 401 },
        ),
      ),
    );
    renderCard();
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: t("twoFactor.disable.action") }));
    await user.type(
      await screen.findByLabelText(t("twoFactor.disable.passwordLabel")),
      "WrongPassword1",
    );
    await user.type(screen.getByLabelText(t("twoFactor.disable.codeLabel")), "123456");
    await user.click(screen.getByRole("button", { name: t("twoFactor.disable.confirm") }));

    expect(
      await screen.findByText(t("twoFactor.disable.errors.passwordInvalid")),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(t("twoFactor.disable.passwordLabel"))).toBeInTheDocument();
    expect(screen.getByTestId("two-factor-status")).toHaveTextContent(t("twoFactor.status.active"));
    expect(disableCount).toBe(0);
  });

  it("turns the state inactive after disabling a factor the enrollment reported as already active", async () => {
    server.use(
      http.get(ME_URL, () => HttpResponse.json({ ...ME_RESPONSE, recoveryCodesRemaining: 10 })),
      http.post(ENROLL_URL, () =>
        HttpResponse.json(
          { statusCode: 409, code: "UA-AUTH-015", message: "already active" },
          { status: 409 },
        ),
      ),
      http.post(DISABLE_URL, () => HttpResponse.json({ twoFactorEnabled: false })),
    );
    renderCard();
    const user = userEvent.setup();

    await clickEnrollOffer(user);
    expect(await screen.findByTestId("two-factor-status")).toHaveTextContent(
      t("twoFactor.status.active"),
    );

    await user.click(await screen.findByRole("button", { name: t("twoFactor.disable.action") }));
    await user.type(
      await screen.findByLabelText(t("twoFactor.disable.passwordLabel")),
      "S3cret@2026",
    );
    await user.type(screen.getByLabelText(t("twoFactor.disable.codeLabel")), "123456");
    await user.click(screen.getByRole("button", { name: t("twoFactor.disable.confirm") }));

    expect(await screen.findByTestId("two-factor-status")).toHaveTextContent(
      t("twoFactor.status.inactive"),
    );
    expect(screen.queryByRole("button", { name: t("twoFactor.disable.action") })).toBeNull();
  });

  it("shows the catalog copy when the factor code is rejected", async () => {
    activeMe();
    server.use(
      http.post(DISABLE_URL, () =>
        HttpResponse.json(
          { statusCode: 401, code: "UA-AUTH-013", message: "invalid code" },
          { status: 401 },
        ),
      ),
    );
    renderCard();
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: t("twoFactor.disable.action") }));
    await user.type(
      await screen.findByLabelText(t("twoFactor.disable.passwordLabel")),
      "S3cret@2026",
    );
    await user.type(screen.getByLabelText(t("twoFactor.disable.codeLabel")), "999999");
    await user.click(screen.getByRole("button", { name: t("twoFactor.disable.confirm") }));

    expect(await screen.findByText(tCommon("error.ua.UA-AUTH-013"))).toBeInTheDocument();
    expect(screen.getByTestId("two-factor-status")).toHaveTextContent(t("twoFactor.status.active"));
  });

  it("has no axe violations with the disable dialog open", async () => {
    activeMe();
    const { container } = renderCard();
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: t("twoFactor.disable.action") }));

    expect(await axe(container)).toHaveNoViolations();
  });

  it("requires both the password and the code before calling the API", async () => {
    activeMe();
    renderCard();
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: t("twoFactor.disable.action") }));
    await user.click(screen.getByRole("button", { name: t("twoFactor.disable.confirm") }));

    expect(await screen.findByText(t("twoFactor.disable.passwordRequired"))).toBeInTheDocument();
    expect(screen.getByText(t("twoFactor.disable.codeRequired"))).toBeInTheDocument();
    expect(disableBody).toBeNull();
  });
});

describe("TwoFactorCard second factor actions", () => {
  it("groups the recovery and disable actions in one labelled section, with the disable in destructive tone", async () => {
    server.use(
      http.get(ME_URL, () =>
        HttpResponse.json({
          ...ME_RESPONSE,
          twoFactorEnabled: true,
          recoveryCodesRemaining: 5,
        }),
      ),
    );
    renderCard();

    const actions = await screen.findByRole("region", { name: t("twoFactor.actions.title") });
    const regenerate = within(actions).getByRole("button", {
      name: t("twoFactor.recovery.regenerate"),
    });
    const disable = within(actions).getByRole("button", { name: t("twoFactor.disable.action") });

    expect(regenerate).toBeInTheDocument();
    expect(disable).toBeInTheDocument();
    expect(disable.className).toContain("text-destructive");
    expect(
      within(actions).getByText(t("twoFactor.recovery.remaining", { count: 5 })),
    ).toBeInTheDocument();
  });
});
