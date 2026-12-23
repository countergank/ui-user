import { describe, expect, it } from "vitest";

import { auditEntryMeta } from "./format";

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
