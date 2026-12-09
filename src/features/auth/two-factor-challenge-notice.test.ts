import { describe, expect, it } from "vitest";

import { challengeNoticeKey } from "./two-factor-challenge-notice";

const idle = { throttled: false, secondsLeft: 0, sent: false, emailError: null };

describe("challengeNoticeKey", () => {
  it("shows nothing before the user asks for an email code", () => {
    expect(challengeNoticeKey(idle)).toBeNull();
  });

  it("shows the wait notice while the resend cooldown is still running", () => {
    expect(challengeNoticeKey({ ...idle, throttled: true, secondsLeft: 42 })).toBe("emailWait");
  });

  it("drops the wait notice once the cooldown reaches zero", () => {
    expect(challengeNoticeKey({ ...idle, throttled: true, secondsLeft: 0 })).toBeNull();
  });

  it("shows the send notice after a code was mailed", () => {
    expect(challengeNoticeKey({ ...idle, sent: true })).toBe("emailSent");
  });

  it("drops the send notice while a non-throttled email error is live", () => {
    expect(challengeNoticeKey({ ...idle, sent: true, emailError: new Error("boom") })).toBeNull();
  });

  it("keeps the latest throttled attempt on screen over a previous send", () => {
    expect(
      challengeNoticeKey({
        throttled: true,
        secondsLeft: 59,
        sent: true,
        emailError: new Error("t"),
      }),
    ).toBe("emailWait");
  });
});
