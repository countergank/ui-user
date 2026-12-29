import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import { i18n } from "@/lib/i18n";
import { stubNavigatorClipboard as stubClipboard } from "@/test/clipboard";

import { AuditLogDetailSheet, COPY_REVERT_MS } from "./audit-log-detail-sheet";
import type { AuditLogEntryDTO } from "./types";

const tOps = i18n.getFixedT(null, "ops");

const ENTRY: AuditLogEntryDTO = {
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

function renderSheet(entry: AuditLogEntryDTO | null = ENTRY) {
  return render(
    <AuditLogDetailSheet entry={entry} open={entry !== null} onOpenChange={() => undefined} />,
  );
}

describe("AuditLogDetailSheet", () => {
  it("shows every DTO field and the formatted JSON of the metadata", async () => {
    renderSheet();

    const sheet = await screen.findByRole("dialog");
    expect(sheet).toHaveTextContent("corr-1");
    expect(sheet).toHaveTextContent('"source": "console"');
    expect(sheet).toHaveTextContent('"actor": "admin"');
    expect(sheet).toHaveTextContent("203.0.113.7");
    expect(sheet).toHaveTextContent("Mozilla/5.0 (Test Runner)");
    expect(sheet).toHaveTextContent(tOps("audit.detail.correlationId"));
    expect(sheet).toHaveTextContent(tOps("audit.detail.metadata"));
    expect(sheet).toHaveTextContent(tOps("audit.detail.businessContext"));
  });

  it("marks the absent optional fields with a dash", async () => {
    renderSheet({
      ...ENTRY,
      userId: null,
      statusCode: null,
      duration: null,
      correlationId: null,
      resourceId: null,
      ipAddress: null,
      userAgent: null,
      httpMethod: null,
      endpoint: null,
      businessContext: null,
      metadata: null,
    });

    const sheet = await screen.findByRole("dialog");
    const dashes = within(sheet).getAllByText("—");
    expect(dashes.length).toBeGreaterThan(0);
    expect(
      screen.queryByRole("button", { name: tOps("audit.detail.copy") }),
    ).not.toBeInTheDocument();
  });

  it("copies the correlationId and confirms with the copied label", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(() => Promise.resolve());
    const restoreClipboard = stubClipboard(writeText);

    try {
      renderSheet();
      const sheet = await screen.findByRole("dialog");

      await user.click(within(sheet).getByRole("button", { name: tOps("audit.detail.copy") }));

      expect(writeText).toHaveBeenCalledWith("corr-1");
      expect(
        await within(sheet).findByRole("button", { name: tOps("audit.detail.copied") }),
      ).toBeInTheDocument();
    } finally {
      restoreClipboard();
    }
  });

  it("shows the copy failure label when the clipboard rejects the write", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(() => Promise.reject(new Error("denied")));
    const restoreClipboard = stubClipboard(writeText);

    try {
      renderSheet();
      const sheet = await screen.findByRole("dialog");

      await user.click(within(sheet).getByRole("button", { name: tOps("audit.detail.copy") }));

      expect(
        await within(sheet).findByRole("button", { name: tOps("audit.detail.copyFailed") }),
      ).toBeInTheDocument();
    } finally {
      restoreClipboard();
    }
  });

  it("shows the copy failure label when the clipboard API is unavailable", async () => {
    const user = userEvent.setup();
    const restoreClipboard = stubClipboard();

    try {
      renderSheet();
      const sheet = await screen.findByRole("dialog");

      await user.click(within(sheet).getByRole("button", { name: tOps("audit.detail.copy") }));

      expect(
        await within(sheet).findByRole("button", { name: tOps("audit.detail.copyFailed") }),
      ).toBeInTheDocument();
    } finally {
      restoreClipboard();
    }
  });

  it("reverts the copied label after the timeout", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    const restoreClipboard = stubClipboard(writeText);

    try {
      renderSheet();
      const sheet = await screen.findByRole("dialog");

      vi.useFakeTimers();
      fireEvent.click(within(sheet).getByRole("button", { name: tOps("audit.detail.copy") }));
      await act(async () => {
        await Promise.resolve();
      });

      expect(
        within(sheet).getByRole("button", { name: tOps("audit.detail.copied") }),
      ).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(COPY_REVERT_MS);
      });

      expect(
        within(sheet).getByRole("button", { name: tOps("audit.detail.copy") }),
      ).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
      restoreClipboard();
    }
  });

  it("has no axe violations when open", async () => {
    renderSheet();
    await screen.findByRole("dialog");

    const results = await axe(document.body);
    expect(results).toHaveNoViolations();
  });
});
