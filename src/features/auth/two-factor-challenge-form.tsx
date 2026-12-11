import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { AppError } from "@/lib/errors";
import { resolveApiErrorPresentation } from "@/lib/errors/resolve";

import { useRequestTwoFactorEmailCode } from "./hooks/use-request-two-factor-email-code";
import { useResendCountdown } from "./hooks/use-resend-countdown";
import { useVerifyTwoFactorChallenge } from "./hooks/use-verify-two-factor-challenge";
import { challengeNoticeKey } from "./two-factor-challenge-notice";
import {
  type TwoFactorChallengeValues,
  createTwoFactorChallengeSchema,
} from "./two-factor-challenge-schema";

export interface TwoFactorChallengeFormProps {
  challengeToken: string;
  destination: string;
  onChallengeExpired: () => void;
  onBackToLogin: () => void;
}

function isExpiredChallenge(error: Error | null): boolean {
  return error instanceof AppError && error.code === "UA-AUTH-014";
}

function isThrottledResend(error: Error | null): boolean {
  return error instanceof AppError && error.code === "UA-COM-005";
}

type ChallengeAction = "verify" | "requestEmailCode";

export function TwoFactorChallengeForm({
  challengeToken,
  destination,
  onChallengeExpired,
  onBackToLogin,
}: TwoFactorChallengeFormProps) {
  const { t } = useTranslation("auth");
  const { t: tCommon } = useTranslation();
  const schema = createTwoFactorChallengeSchema(t);

  const form = useForm<TwoFactorChallengeValues>({
    resolver: zodResolver(schema),
    defaultValues: { code: "" },
  });

  const navigate = useNavigate();
  const verifyMutation = useVerifyTwoFactorChallenge();
  const emailCodeMutation = useRequestTwoFactorEmailCode();
  const countdown = useResendCountdown();
  const [emailCodeSent, setEmailCodeSent] = useState(false);
  const [latestAction, setLatestAction] = useState<ChallengeAction | null>(null);

  const verifyError = verifyMutation.error;
  const emailCodeError = emailCodeMutation.error;
  const challengeExpired = isExpiredChallenge(verifyError) || isExpiredChallenge(emailCodeError);
  const resendThrottled = isThrottledResend(emailCodeError);
  const actionError = latestAction === "requestEmailCode" ? emailCodeError : verifyError;
  const visibleError =
    actionError !== null && !isExpiredChallenge(actionError) && !isThrottledResend(actionError)
      ? actionError
      : null;
  const errorMessage =
    visibleError === null ? null : tCommon(resolveApiErrorPresentation(visibleError).messageKey);
  const noticeKey = challengeNoticeKey({
    throttled: resendThrottled,
    secondsLeft: countdown.seconds,
    sent: emailCodeSent,
    emailError: emailCodeError,
  });
  const emailNotice =
    noticeKey === "emailWait"
      ? t("challenge.emailWait")
      : noticeKey === "emailSent"
        ? t("challenge.emailSent")
        : null;

  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (challengeExpired) {
      onChallengeExpired();
    }
  }, [challengeExpired, onChallengeExpired]);

  useEffect(() => {
    if (errorMessage !== null) {
      alertRef.current?.focus();
    }
  }, [errorMessage]);

  const onSubmit = form.handleSubmit((values) => {
    setLatestAction("verify");
    verifyMutation.mutate(
      { challengeToken, code: values.code },
      {
        onSuccess: () => {
          void navigate(destination, { replace: true });
        },
      },
    );
  });

  const onRequestEmailCode = () => {
    setLatestAction("requestEmailCode");
    emailCodeMutation.mutate(challengeToken, {
      onSuccess: () => {
        setEmailCodeSent(true);
        countdown.start();
      },
      onError: (error) => {
        if (isThrottledResend(error)) {
          countdown.retryAfterThrottle();
        }
      },
    });
  };

  return (
    <Form {...form}>
      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          void onSubmit(event);
        }}
      >
        <FormField
          control={form.control}
          name="code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("challenge.fields.code")}</FormLabel>
              <FormControl>
                <Input
                  type="text"
                  inputMode="text"
                  autoCapitalize="none"
                  autoComplete="one-time-code"
                  maxLength={10}
                  placeholder="123456"
                  aria-describedby="challenge-code-hint"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <p id="challenge-code-hint" className="text-xs text-muted-foreground">
          {t("challenge.codeHint")}
        </p>

        <Button
          type="submit"
          className="w-full"
          disabled={verifyMutation.isPending}
          aria-busy={verifyMutation.isPending}
        >
          {verifyMutation.isPending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : null}
          {t("challenge.submit")}
        </Button>

        <Button
          type="button"
          variant="link"
          className="w-full"
          disabled={emailCodeMutation.isPending || countdown.seconds > 0}
          aria-busy={emailCodeMutation.isPending}
          onClick={onRequestEmailCode}
        >
          {emailCodeMutation.isPending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : null}
          {countdown.seconds > 0
            ? t("challenge.emailResendIn", { seconds: countdown.seconds })
            : emailCodeSent
              ? t("challenge.emailResend")
              : t("challenge.emailLink")}
        </Button>

        {emailNotice !== null ? (
          <output className="block text-xs text-muted-foreground">{emailNotice}</output>
        ) : null}

        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={verifyMutation.isPending}
          onClick={() => {
            if (form.getValues("code") !== "" && !window.confirm(t("challenge.backConfirm"))) {
              return;
            }

            onBackToLogin();
          }}
        >
          {t("challenge.backToLogin")}
        </Button>

        {errorMessage !== null ? (
          <Alert ref={alertRef} tabIndex={-1} variant="destructive">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        ) : null}
      </form>
    </Form>
  );
}
