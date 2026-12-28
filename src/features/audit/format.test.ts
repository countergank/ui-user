import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { auditEntryMeta, auditStatusTone, formatAuditTime } from "./format";

describe("auditEntryMeta", () => {
  it("joins the resource with the status code and the duration", () => {
    expect(auditEntryMeta({ resource: "user", statusCode: 200, duration: 84 })).toBe(
      "user · 200 · 84ms",
    );
  });

  it("omits the parts the entry does not carry", () => {
    expect(auditEntryMeta({ resource: "auth", statusCode: null, duration: undefined })).toBe(
      "auth",
    );
    expect(auditEntryMeta({ resource: "role", statusCode: 403, duration: null })).toBe(
      "role · 403",
    );
    expect(auditEntryMeta({ resource: "session", statusCode: undefined, duration: 0 })).toBe(
      "session · 0ms",
    );
  });
});

describe("auditStatusTone", () => {
  it("marks 2xx responses as success", () => {
    expect(auditStatusTone(200)).toBe("bg-success");
  });

  it("marks 3xx redirects as info, not success", () => {
    expect(auditStatusTone(302)).toBe("bg-info");
  });

  it("marks 4xx client errors as warning", () => {
    expect(auditStatusTone(404)).toBe("bg-warning");
  });

  it("marks 5xx server errors as destructive", () => {
    expect(auditStatusTone(500)).toBe("bg-destructive");
  });

  it("falls back to the neutral tone for 1xx informational statuses", () => {
    expect(auditStatusTone(100)).toBe("bg-accent-foreground");
  });

  it("falls back to the neutral tone for a missing status", () => {
    expect(auditStatusTone(null)).toBe("bg-accent-foreground");
    expect(auditStatusTone(undefined)).toBe("bg-accent-foreground");
  });
});

describe("formatAuditTime", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-06-02T12:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders minutes under an hour", () => {
    expect(formatAuditTime("2024-06-02T11:15:00.000Z", "en")).toBe("45 min. ago");
  });

  it("renders hours under a day", () => {
    expect(formatAuditTime("2024-06-02T10:00:00.000Z", "en")).toBe("2 hr. ago");
  });

  it("renders days beyond a day", () => {
    expect(formatAuditTime("2024-05-31T12:00:00.000Z", "en")).toBe("2 days ago");
  });
});
