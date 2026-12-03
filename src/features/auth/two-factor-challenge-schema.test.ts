import { describe, expect, it } from "vitest";

import { i18n } from "@/lib/i18n";

import { createTwoFactorChallengeSchema } from "./two-factor-challenge-schema";

const t = i18n.getFixedT(null, "auth");
const schema = createTwoFactorChallengeSchema(t);

function errorsFor(values: { code: string }) {
  const result = schema.safeParse(values);

  return result.success ? {} : result.error.flatten().fieldErrors;
}

describe("two-factor challenge schema", () => {
  it("accepts a 6-digit code", () => {
    expect(schema.safeParse({ code: "482913" }).success).toBe(true);
  });

  it("requires a code with the localized message", () => {
    expect(errorsFor({ code: "   " }).code).toEqual([
      t("challenge.errors.codeRequired"),
      t("challenge.errors.codeInvalid"),
    ]);
  });

  it("rejects a non-6-digit code with the localized message", () => {
    expect(errorsFor({ code: "abcdef" }).code).toEqual([t("challenge.errors.codeInvalid")]);
    expect(errorsFor({ code: "12345" }).code).toEqual([t("challenge.errors.codeInvalid")]);
    expect(errorsFor({ code: "1234567" }).code).toEqual([t("challenge.errors.codeInvalid")]);
  });

  it("translates the same rules in another language", () => {
    const es = i18n.getFixedT("es", "auth");
    const result = createTwoFactorChallengeSchema(es).safeParse({ code: "abc" });

    expect(result.success).toBe(false);
    if (result.success) {
      throw new Error("the letter code should not validate");
    }
    expect(result.error.flatten().fieldErrors.code).toEqual([es("challenge.errors.codeInvalid")]);
  });
});
