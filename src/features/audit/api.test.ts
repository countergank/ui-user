import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import type { ListParams } from "@/components/data-list/params";

import { AUDIT_LOGS_PATH, auditLogsQueryFromListParams, fetchAuditLogs } from "./api";

const AUDIT_URL = `https://test.invalid${AUDIT_LOGS_PATH}`;

const ENTRY = {
  id: "a1",
  action: "user.update",
  resource: "user",
  createdAt: "2026-11-18T10:00:00.000Z",
  userId: "u1",
  statusCode: 200,
  duration: 84,
  correlationId: "corr-1",
  resourceId: "u2",
  ipAddress: "203.0.113.7",
  userAgent: "Mozilla/5.0 (Test Runner)",
  httpMethod: "PATCH",
  endpoint: "/admin/users/u2",
  businessContext: { actor: "admin" },
  metadata: { source: "console" },
};

const PAGE = { data: [ENTRY], total: 1, page: 1, limit: 20, totalPages: 1 };

let lastUrl: URL | null = null;

const server = setupServer(
  http.get(AUDIT_URL, ({ request }) => {
    lastUrl = new URL(request.url);

    return HttpResponse.json(PAGE);
  }),
);

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  server.resetHandlers();
  lastUrl = null;
});

afterAll(() => {
  server.close();
});

describe("fetchAuditLogs", () => {
  it("sends only limit when no other filter is defined", async () => {
    await fetchAuditLogs({ limit: 5 });

    expect(lastUrl?.search).toBe("?limit=5");
  });

  it("sends every defined filter and page", async () => {
    await fetchAuditLogs({
      limit: 20,
      page: 2,
      userId: "u1",
      action: "user.update",
      resource: "user",
      from: "2026-11-01",
      to: "2026-11-18",
      ipAddress: "203.0.113.7",
    });

    expect(lastUrl?.searchParams.get("limit")).toBe("20");
    expect(lastUrl?.searchParams.get("page")).toBe("2");
    expect(lastUrl?.searchParams.get("userId")).toBe("u1");
    expect(lastUrl?.searchParams.get("action")).toBe("user.update");
    expect(lastUrl?.searchParams.get("resource")).toBe("user");
    expect(lastUrl?.searchParams.get("from")).toBe("2026-11-01T00:00:00.000Z");
    expect(lastUrl?.searchParams.get("to")).toBe("2026-11-18T23:59:59.999Z");
    expect(lastUrl?.searchParams.get("ipAddress")).toBe("203.0.113.7");
  });

  it("keeps a full ISO datetime unchanged", async () => {
    await fetchAuditLogs({ limit: 20, from: "2026-11-01T10:30:00.000Z" });

    expect(lastUrl?.searchParams.get("from")).toBe("2026-11-01T10:30:00.000Z");
  });

  it("keeps the detail fields of the DTO after validation", async () => {
    const page = await fetchAuditLogs({ limit: 20 });

    expect(page.data[0]).toEqual(ENTRY);
  });
});

describe("auditLogsQueryFromListParams", () => {
  it("maps every list filter into the query", () => {
    const params: ListParams = {
      sortBy: "createdAt",
      sortOrder: "desc",
      page: 3,
      limit: 20,
      filters: {
        action: "user.update",
        resource: "user",
        userId: "u1",
        ipAddress: "203.0.113.7",
        from: "2026-11-01",
        to: "2026-11-18",
      },
    };

    expect(auditLogsQueryFromListParams(params)).toEqual({
      limit: 20,
      page: 3,
      userId: "u1",
      action: "user.update",
      resource: "user",
      from: "2026-11-01",
      to: "2026-11-18",
      ipAddress: "203.0.113.7",
    });
  });

  it("leaves the unused filters undefined", () => {
    const params: ListParams = {
      sortBy: "createdAt",
      sortOrder: "desc",
      page: 1,
      limit: 20,
      filters: {},
    };

    expect(auditLogsQueryFromListParams(params)).toEqual({
      limit: 20,
      page: 1,
      userId: undefined,
      action: undefined,
      resource: undefined,
      from: undefined,
      to: undefined,
      ipAddress: undefined,
    });
  });
});
