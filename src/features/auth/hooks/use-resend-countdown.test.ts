import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { RESEND_INTERVAL_SECONDS, useResendCountdown } from "./use-resend-countdown";

describe("useResendCountdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("starts at zero so the first request is available on entry", () => {
    const { result } = renderHook(() => useResendCountdown());

    expect(result.current.seconds).toBe(0);
  });

  it("counts the whole resend window down to zero, one second at a time", () => {
    const { result } = renderHook(() => useResendCountdown());

    act(() => {
      result.current.start();
    });

    expect(RESEND_INTERVAL_SECONDS).toBe(60);
    expect(result.current.seconds).toBe(60);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.seconds).toBe(59);

    act(() => {
      vi.advanceTimersByTime(59_000);
    });
    expect(result.current.seconds).toBe(0);
  });

  it("rearms the full window on a new measured send", () => {
    const { result } = renderHook(() => useResendCountdown());

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(result.current.seconds).toBe(30);

    act(() => {
      result.current.start();
    });
    expect(result.current.seconds).toBe(60);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.seconds).toBe(59);
  });

  it("keeps only what is left of the window when a throttled retry arrives", () => {
    const { result } = renderHook(() => useResendCountdown());

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(30_000);
    });

    act(() => {
      result.current.retryAfterThrottle();
    });
    expect(result.current.seconds).toBe(30);

    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(result.current.seconds).toBe(0);
  });

  it("does not block when the throttled retry lands after the measured window is over", () => {
    const { result } = renderHook(() => useResendCountdown());

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    act(() => {
      result.current.retryAfterThrottle();
    });
    expect(result.current.seconds).toBe(0);
  });

  it("arms the full window when a throttled retry arrives before this tab sent anything", () => {
    const { result } = renderHook(() => useResendCountdown());

    act(() => {
      result.current.retryAfterThrottle();
    });

    expect(result.current.seconds).toBe(60);
  });
});
