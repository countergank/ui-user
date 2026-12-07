import { z } from "zod";

import { AppError } from "@/lib/errors";
import { httpClient } from "@/lib/session/session";

import { profileSchema } from "./types";
import type { ProfileDTO } from "./types";

export interface UpdateProfilePayload {
  name?: string;
  lastName?: string;
}

export type TwoFactorEnrollmentDTO = z.infer<typeof twoFactorEnrollmentSchema>;

export type TwoFactorActivationDTO = z.infer<typeof twoFactorActivationSchema>;

export type TwoFactorDisableDTO = z.infer<typeof twoFactorDisableSchema>;

const TWO_FACTOR_CODE_PATTERN = /^\d{6}$/;

const TWO_FACTOR_DISABLE_CODE_PATTERN = /^(\d{6}|[0-9A-HJKMNP-TV-Z]{10})$/i;

const twoFactorEnrollmentSchema = z.object({
  secret: z.string().min(1),
  otpauthUrl: z.string().min(1),
});

const twoFactorActivationSchema = z.object({
  twoFactorEnabled: z.boolean(),
  recoveryCodes: z.array(z.string().min(1)).min(1),
});

const recoveryCodesSchema = z.object({
  recoveryCodes: z.array(z.string().min(1)).min(1),
});

const twoFactorDisableSchema = z.object({
  twoFactorEnabled: z.literal(false),
});

/**
 * @returns The validated profile of the signed-in user, so a contract drift on the
 * `{ name, lastName, email }` shape fails here and not in the form.
 */
export async function fetchProfile(): Promise<ProfileDTO> {
  const raw = await httpClient.request<unknown>("/users/profile");

  return profileSchema.parse(raw);
}

/**
 * @param payload - the `PATCH /users/profile` body; every field is optional and only the
 * changed ones travel. The email is read-only on this screen and never part of the payload.
 * @returns The validated `ProfileDTO` as the API echoes it after the patch.
 */
export async function updateProfile(payload: UpdateProfilePayload): Promise<ProfileDTO> {
  const raw = await httpClient.request<unknown>("/users/profile", {
    method: "PATCH",
    body: payload,
  });

  return profileSchema.parse(raw);
}

/**
 * Requests the 6-digit identity code sent to the current email address. The code
 * proves the user keeps control of the current address and is required by
 * `requestEmailChange`; it never travels in the HTTP response, only by email.
 */
export async function requestEmailChangeCode(): Promise<void> {
  await httpClient.request<unknown>("/users/change-email/code", {
    method: "POST",
  });
}

/**
 * @param email - the new address; the change only takes effect after the user confirms
 * it from the email sent to that address (U15).
 * @param code - the 6-digit identity code previously delivered to the current email
 * address by `requestEmailChangeCode`; a wrong or expired code fails as
 * `UA-AUTH-010` before the new email is even checked for duplicates.
 */
export async function requestEmailChange(email: string, code: string): Promise<void> {
  await httpClient.request<unknown>("/users/change-email", {
    method: "POST",
    body: { email, code },
  });
}

/**
 * @param currentPassword - the password the user signed in with, required by the backend
 * to authorize the change.
 * @param newPassword - the replacement password; the backend enforces the same rule set
 * as `passwordRules`, so a client-side-valid password is also server-side-valid.
 * @returns Nothing; the endpoint answers 200 with an empty body.
 */
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await httpClient.request<unknown>("/users/change-password", {
    method: "POST",
    body: { currentPassword, newPassword },
  });
}

/**
 * @returns The pending TOTP enrollment: the base32 `secret`, shown once and replaced by a
 * re-enroll, plus the `otpauthUrl` the QR code renders for the authenticator app.
 */
export async function enrollTwoFactor(): Promise<TwoFactorEnrollmentDTO> {
  const raw = await httpClient.request<unknown>("/auth/2fa/enroll", {
    method: "POST",
  });

  return twoFactorEnrollmentSchema.parse(raw);
}

/**
 * @param code - the 6-digit code the user's authenticator app currently shows; anything else
 * is rejected as `UA-AUTH-013` before any network traffic, mirroring the server contract.
 * @returns The activation echo from the API: `twoFactorEnabled` turned on plus the
 * single-use `recoveryCodes` the backend generated, shown once and never served again.
 */
export async function activateTwoFactor(code: string): Promise<TwoFactorActivationDTO> {
  if (!TWO_FACTOR_CODE_PATTERN.test(code)) {
    throw new AppError("The two-factor activation code must be exactly 6 digits.", {
      code: "UA-AUTH-013",
      status: 401,
    });
  }

  const raw = await httpClient.request<unknown>("/auth/2fa/activate", {
    method: "POST",
    body: { code },
  });

  return twoFactorActivationSchema.parse(raw);
}

/**
 * @param currentPassword - the password the user signed in with; the backend demands it so a
 * stolen bearer token cannot turn off the second factor on its own.
 * @param code - a live factor: the 6 digits the authenticator app shows, or one of the
 * 10-character recovery codes. Anything else is rejected as `UA-AUTH-013` before any network
 * traffic, mirroring the server contract.
 * @returns The cleared flag the API echoes. The disable purges the TOTP secret, the whole
 * recovery set and the state flags in one write, and the API emails the user about it.
 */
export async function disableTwoFactor(
  currentPassword: string,
  code: string,
): Promise<TwoFactorDisableDTO> {
  if (!TWO_FACTOR_DISABLE_CODE_PATTERN.test(code)) {
    throw new AppError(
      "The two-factor disable code must be 6 digits or a 10-character recovery code.",
      { code: "UA-AUTH-013", status: 401 },
    );
  }

  const raw = await httpClient.request<unknown>("/auth/2fa/disable", {
    method: "POST",
    body: { currentPassword, code },
  });

  return twoFactorDisableSchema.parse(raw);
}

/**
 * @param currentPassword - the password the user signed in with; the backend requires it
 * so a stolen bearer token cannot mint a durable break-glass credential.
 * @returns A fresh single-use recovery-code set. The plaintext codes travel in this
 * response exactly once and every previous code stops being valid.
 */
export async function regenerateRecoveryCodes(currentPassword: string): Promise<string[]> {
  const raw = await httpClient.request<unknown>("/auth/2fa/recovery-codes/regenerate", {
    method: "POST",
    body: { currentPassword },
  });

  return recoveryCodesSchema.parse(raw).recoveryCodes;
}

export const PROFILE_PHOTO_URL = "/users/profile/photo";

const PROFILE_PHOTO_MAX_BYTES = 2 * 1024 * 1024;

const ACCEPTED_PROFILE_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const profilePhotoUploadSchema = z.object({ avatarUrl: z.string().min(1) });

function assertUploadablePhoto(file: File): void {
  if (!ACCEPTED_PROFILE_PHOTO_TYPES.has(file.type)) {
    throw new AppError("The profile photo format is not supported.", { code: "UA-USR-005" });
  }

  if (file.size > PROFILE_PHOTO_MAX_BYTES) {
    throw new AppError("The profile photo exceeds the 2 MB limit.", { code: "UA-USR-006" });
  }
}

/**
 * @param file - the image selected by the user; validated before any network traffic against
 * the endpoint contract (JPG, PNG or WebP, up to 2 MB).
 * @returns The served `avatarUrl` echoed by the API, parsed against the contract so a drift
 * fails here and not in the avatar.
 */
export async function uploadProfilePhoto(file: File): Promise<{ avatarUrl: string }> {
  assertUploadablePhoto(file);

  const form = new FormData();
  form.append("file", file);

  const raw = await httpClient.request<unknown>(PROFILE_PHOTO_URL, {
    method: "POST",
    body: form,
  });

  return profilePhotoUploadSchema.parse(raw);
}
