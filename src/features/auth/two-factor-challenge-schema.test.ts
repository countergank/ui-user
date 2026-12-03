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

  it("accepts a 10-character recovery code case-insensitively", () => {
    expect(schema.safeParse({ code: "A2C4D6E8F9" }).success).toBe(true);
    expect(schema.safeParse({ code: "a2c4d6e8f9" }).success).toBe(true);
  });

  it("rejects recovery codes outside the Crockford base32 alphabet or length", () => {
    for (const code of ["A2C4D6E8FI", "A2C4D6E8FL", "A2C4D6E8FO", "A2C4D6E8FU"]) {
      expect(errorsFor({ code }).code).toEqual([t("challenge.errors.codeInvalid")]);
    }
    expect(errorsFor({ code: "A2C4D6E8F" }).code).toEqual([t("challenge.errors.codeInvalid")]);
    expect(errorsFor({ code: "A2C4D6E8F90" }).code).toEqual([t("challenge.errors.codeInvalid")]);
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
