import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { ReactNode } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { usePermissionLabels } from "./use-permission-labels";
import { usePermissionsCatalog } from "./use-permissions-catalog";

const PERMISSIONS_URL = "https://test.invalid/permissions";

const CATALOG = {
  data: [
    { _id: "p1", name: "user:read", description: "Read users" },
    { _id: "p2", name: "user:write", description: "Write users" },
  ],
  total: 22,
  page: 1,
  limit: 100,
  totalPages: 1,
};

let requestCount = 0;

const server = setupServer(
  http.get(PERMISSIONS_URL, () => {
    requestCount += 1;

    return HttpResponse.json(CATALOG);
  }),
);

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  server.resetHandlers();
  requestCount = 0;
});

afterAll(() => {
  server.close();
});

function CatalogProbe() {
  const labels = usePermissionLabels(true);
  const catalog = usePermissionsCatalog(true);

  return (
    <div>
      <output data-testid="permissions-total">{catalog.total}</output>
      <output data-testid="user-read-label">{labels.labels["user:read"]}</output>
    </div>
  );
}

function renderProbe() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );

  return render(<CatalogProbe />, { wrapper });
}

describe("usePermissionsCatalog", () => {
  it("serves labels and the total to both hooks from one GET /permissions request (S6, S15)", async () => {
    renderProbe();

    await waitFor(() => {
      expect(screen.getByTestId("permissions-total")).toHaveTextContent("22");
    });
    expect(screen.getByTestId("user-read-label")).toHaveTextContent("Read users");
    expect(requestCount).toBe(1);
  });
});
