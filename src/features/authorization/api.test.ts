import { beforeEach, describe, expect, it, vi } from "vitest";

import { DataFetchError } from "@/lib/errors";

import { httpClient } from "@/lib/session/session";

import { fetchMe } from "./api";

const requestSpy = vi.spyOn(httpClient, "request");

const ME_RESPONSE = {
  id: "usr_1",
  name: "Ada",
  lastName: "Lovelace",
  email: "ada@countergank.com",
  role: "admin",
  permissions: ["users:read"],
  avatarUrl: null,
  recoveryCodesRemaining: 8,
};

beforeEach(() => {
  requestSpy.mockReset();
});

describe("fetchMe", () => {
  it("gets /auth/me and returns the session user with the recovery codes remaining", async () => {
    requestSpy.mockResolvedValue(ME_RESPONSE);

    const result = await fetchMe();

    expect(result).toEqual(ME_RESPONSE);
    expect(requestSpy).toHaveBeenCalledTimes(1);
    expect(requestSpy.mock.calls[0][0]).toBe("/auth/me");
  });

  it("accepts an explicit null second-factor state as unknown instead of dropping the whole session profile", async () => {
    requestSpy.mockResolvedValue({ ...ME_RESPONSE, twoFactorEnabled: null });

    const result = await fetchMe();

    expect(result.twoFactorEnabled).toBeNull();
    expect(result.role).toBe("admin");
    expect(result.recoveryCodesRemaining).toBe(8);
  });

  it("rejects a response missing the recovery codes count as a contract drift", async () => {
    const { recoveryCodesRemaining: _omitted, ...drifted } = ME_RESPONSE;
    requestSpy.mockResolvedValue(drifted);

    const error = await fetchMe().catch((thrown: unknown) => thrown);

    expect(error).toBeInstanceOf(DataFetchError);
    expect((error as DataFetchError).code).toBe("ME_CONTRACT_INVALID");
  });
});
