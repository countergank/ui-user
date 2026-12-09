import { useCallback, useEffect, useRef, useState } from "react";

export const RESEND_INTERVAL_SECONDS = 60;

export interface ResendCountdown {
  seconds: number;
  start: () => void;
  retryAfterThrottle: () => void;
}

/**
 * Client-side mirror of the API resend window for the emailed second-factor code.
 *
 * @returns `seconds` left in the current window; `start` to arm a fresh full window
 * after a send this tab measured; and `retryAfterThrottle` to arm only what is left of
 * that same window, so a throttled retry never extends the cooldown past the send the
 * window is measured from. Every tick reports the time left against the deadline, so a
 * slow frame never drifts; reaching zero only re-enables the control in the UI, it
 * never unlocks the server-side window.
 */
export function useResendCountdown(): ResendCountdown {
  const [deadline, setDeadline] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const sentAt = useRef<number | null>(null);

  const start = useCallback(() => {
    const now = Date.now();
    sentAt.current = now;
    setDeadline(now + RESEND_INTERVAL_SECONDS * 1000);
    setSeconds(RESEND_INTERVAL_SECONDS);
  }, []);

  const retryAfterThrottle = useCallback(() => {
    if (sentAt.current === null) {
      start();
      return;
    }

    const elapsed = Math.floor((Date.now() - sentAt.current) / 1000);
    const remaining = Math.max(0, RESEND_INTERVAL_SECONDS - elapsed);

    if (remaining === 0) {
      setDeadline(null);
      setSeconds(0);
      return;
    }

    setDeadline(sentAt.current + RESEND_INTERVAL_SECONDS * 1000);
    setSeconds(remaining);
  }, [start]);

  useEffect(() => {
    if (deadline === null) {
      return;
    }

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(remaining);

      if (remaining === 0) {
        setDeadline(null);
      }
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [deadline]);

  return { seconds, start, retryAfterThrottle };
}
