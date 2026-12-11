export type ChallengeNoticeKey = "emailWait" | "emailSent";

export interface ChallengeNoticeState {
  throttled: boolean;
  secondsLeft: number;
  sent: boolean;
  emailError: unknown;
}

/**
 * Decides which email-fallback notice the challenge screen shows.
 *
 * @param state - the live resend state: whether the last request was throttled, the
 * seconds left in the cooldown, whether a code was already mailed, and the current
 * email-code error.
 * @returns `emailWait` only while the cooldown is still running, so the notice can
 * never contradict an enabled resend control; `emailSent` only while no email-code
 * error is live, so a failed request never keeps advertising a previous send; `null`
 * when neither statement is true.
 */
export function challengeNoticeKey(state: ChallengeNoticeState): ChallengeNoticeKey | null {
  if (state.throttled && state.secondsLeft > 0) {
    return "emailWait";
  }

  if (state.emailError === null && state.sent) {
    return "emailSent";
  }

  return null;
}
