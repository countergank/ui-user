import type { TFunction } from "i18next";
import { z } from "zod";

const TWO_FACTOR_CODE_PATTERN = /^(\d{6}|[0-9A-HJKMNP-TV-Z]{10})$/i;

export function createTwoFactorChallengeSchema(t: TFunction<"auth">) {
  return z.object({
    code: z
      .string()
      .trim()
      .refine((value) => value !== "", t("challenge.errors.codeRequired"))
      .refine((value) => TWO_FACTOR_CODE_PATTERN.test(value), t("challenge.errors.codeInvalid")),
  });
}

export type TwoFactorChallengeValues = z.infer<ReturnType<typeof createTwoFactorChallengeSchema>>;
