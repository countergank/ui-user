import { beforeEach, describe, expect, it, vi } from "vitest";

import { AppError } from "@/lib/errors";
import { httpClient } from "@/lib/session/session";

import {
  confirmEmailChange,
  requestTwoFactorEmailCode,
  revertEmailChange,
  verifyTwoFactorChallenge,
} from "./api";

const requestSpy = vi.spyOn(httpClient, "request");

beforeEach(() => {
  requestSpy.mockReset();
});

describe("confirmEmailChange", () => {
  it("posts the URL token on /auth/confirm-email-change and resolves on 200", async () => {
    requestSpy.mockResolvedValue({});

    await confirmEmailChange("58fcd204-0a43-47db-995e-84e44b7000c0");

    expect(requestSpy).toHaveBeenCalledTimes(1);
    const [path, options] = requestSpy.mock.calls[0] as [
      string,
      { method?: string; body?: unknown },
    ];
    expect(path).toBe("/auth/confirm-email-change");
    expect(options.method).toBe("POST");
    expect(options.body).toEqual({ token: "58fcd204-0a43-47db-995e-84e44b7000c0" });
  });
});

describe("verifyTwoFactorChallenge", () => {
  it("posts a recovery code on /auth/2fa/challenge and resolves with the auth response", async () => {
    requestSpy.mockResolvedValue({});

    await verifyTwoFactorChallenge("tok-1", "A2C4D6E8F9");

    expect(requestSpy).toHaveBeenCalledTimes(1);
    const [path, options] = requestSpy.mock.calls[0] as [
      string,
      { method?: string; body?: unknown },
    ];
    expect(path).toBe("/auth/2fa/challenge");
    expect(options.method).toBe("POST");
    expect(options.body).toEqual({ challengeToken: "tok-1", code: "A2C4D6E8F9" });
  });

  it("rejects a recovery code with a letter outside Crockford base32 before any traffic", async () => {
    const error = await verifyTwoFactorChallenge("tok-1", "A2C4D6E8FI").catch(
      (thrown: unknown) => thrown,
    );

    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).code).toBe("UA-AUTH-013");
    expect(requestSpy).not.toHaveBeenCalled();
  });
});

describe("requestTwoFactorEmailCode", () => {
  it("posts the challenge token on /auth/2fa/email-code and resolves with the confirmation", async () => {
    requestSpy.mockResolvedValue({ message: "Code sent" });

    await requestTwoFactorEmailCode("tok-1");

    expect(requestSpy).toHaveBeenCalledTimes(1);
    const [path, options] = requestSpy.mock.calls[0] as [
      string,
      { method?: string; body?: unknown },
    ];
    expect(path).toBe("/auth/2fa/email-code");
    expect(options.method).toBe("POST");
    expect(options.body).toEqual({ challengeToken: "tok-1" });
  });
});

describe("revertEmailChange", () => {
  it("posts the URL token on /auth/revert-email-change and resolves on 200", async () => {
    requestSpy.mockResolvedValue({});

    await revertEmailChange("1d84a5f6-0b2e-4f1a-9f3c-5a0f8f2b7e11");

    expect(requestSpy).toHaveBeenCalledTimes(1);
    const [path, options] = requestSpy.mock.calls[0] as [
      string,
      { method?: string; body?: unknown },
    ];
    expect(path).toBe("/auth/revert-email-change");
    expect(options.method).toBe("POST");
    expect(options.body).toEqual({ token: "1d84a5f6-0b2e-4f1a-9f3c-5a0f8f2b7e11" });
  });
});
