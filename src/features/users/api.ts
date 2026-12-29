import { z } from "zod";

import type { ListParams, SortOrder } from "@/components/data-list/params";
import { type ActiveSessionDTO, activeSessionSchema } from "@/features/sessions/types";

import { httpClient } from "@/lib/session/session";

import {
  type CancelEmailChangeResponseDTO,
  type CreateUserResponseDTO,
  type PaginatedUsers,
  type ResetUserTwoFactorResponseDTO,
  type UnlockUserResponseDTO,
  type UserActionResponseDTO,
  type UserDTO,
  type UserMetricsDTO,
  cancelEmailChangeResponseSchema,
  createUserResponseSchema,
  paginatedUsersSchema,
  resetUserTwoFactorResponseSchema,
  unlockUserResponseSchema,
  userActionResponseSchema,
  userMetricsSchema,
  userSchema,
} from "./types";

export interface CreateUserPayload {
  name: string;
  lastName: string;
  email: string;
  userName: string;
  password: string;
  role: string;
}

export interface UpdateUserPayload {
  name?: string;
  lastName?: string;
  email?: string;
  userName?: string;
  role?: string;
}

export interface UsersQuery {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: SortOrder;
  search?: string;
  role?: string;
  isActive?: boolean;
}

export interface UsersExportQuery {
  search?: string;
  role?: string;
  isActive?: boolean;
}

/**
 * @returns The api-user query; the tri-state `isActive` filter becomes a boolean and absent
 * filters become absent query params.
 */
export function usersQueryFromListParams(params: ListParams): UsersQuery {
  return {
    page: params.page,
    limit: params.limit,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
    search: params.filters.search,
    role: params.filters.role,
    isActive:
      params.filters.isActive === undefined ? undefined : params.filters.isActive === "true",
  };
}

/**
 * @returns The validated `UserMetricsResponseDTO`: the counts behind the list KPIs and the role
 * distribution, so a contract drift fails here and not in the cards.
 */
export async function fetchUserMetrics(): Promise<UserMetricsDTO> {
  const raw = await httpClient.request<unknown>("/admin/users/metrics");

  return userMetricsSchema.parse(raw);
}

/**
 * @param query - `page` is always sent: without it `api-user` answers a flat array instead of
 * the paginated envelope, so the client never omits it.
 * @returns The validated paginated envelope, so a contract drift fails here and not in the table.
 */
export async function fetchUsers(query: UsersQuery): Promise<PaginatedUsers> {
  const search = new URLSearchParams();

  search.set("page", String(query.page));
  search.set("limit", String(query.limit));
  search.set("sortBy", query.sortBy);
  search.set("sortOrder", query.sortOrder);
  if (query.search !== undefined) {
    search.set("search", query.search);
  }
  if (query.role !== undefined) {
    search.set("role", query.role);
  }
  if (query.isActive !== undefined) {
    search.set("isActive", String(query.isActive));
  }

  const raw = await httpClient.request<unknown>(`/admin/users?${search.toString()}`);

  return paginatedUsersSchema.parse(raw);
}

/**
 * @param query - only the filters the export endpoint supports; absent filters do not travel,
 * and the list's pagination and sort never reach the export.
 * @returns The CSV payload as a typed blob, so a large export is never copied into an
 * intermediate string on its way to the browser download.
 */
export async function fetchUsersCsv(query: UsersExportQuery): Promise<Blob> {
  const searchParams = new URLSearchParams();
  if (query.search !== undefined) {
    searchParams.set("search", query.search);
  }
  if (query.role !== undefined) {
    searchParams.set("role", query.role);
  }
  if (query.isActive !== undefined) {
    searchParams.set("isActive", String(query.isActive));
  }

  const queryString = searchParams.toString();
  const path =
    queryString === "" ? "/admin/users/export.csv" : `/admin/users/export.csv?${queryString}`;

  return httpClient.requestBlob(path);
}

/**
 * @param payload - the create-user body; `role` always travels because the form defaults it to
 * `user`, matching the API default.
 * @returns The validated `CreateUserResponseDTO`. The API answers without an `id`, so a drift
 * on that shape fails here and not in the caller.
 */
export async function createUser(payload: CreateUserPayload): Promise<CreateUserResponseDTO> {
  const raw = await httpClient.request<unknown>("/admin/users", {
    method: "POST",
    body: payload,
  });

  return createUserResponseSchema.parse(raw);
}

/**
 * @param id - the user id; it is percent-encoded so a hostile id cannot change the path.
 * @returns The validated `UserDTO`, so a contract drift on the detail shape fails here.
 */
export async function fetchUser(id: string): Promise<UserDTO> {
  const raw = await httpClient.request<unknown>(`/admin/users/${encodeURIComponent(id)}`);

  return userSchema.parse(raw);
}

/**
 * @param id - the user id; it is percent-encoded so a hostile id cannot change the path. The
 * endpoint soft-deletes the user server-side, so the client sends no body.
 * @returns The validated `UserActionResponseDTO`; `message` is the API's already translated
 * confirmation text, ready to show in the toast as-is.
 */
export async function deleteUser(id: string): Promise<UserActionResponseDTO> {
  const raw = await httpClient.request<unknown>(`/admin/users/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  return userActionResponseSchema.parse(raw);
}

/**
 * @param id - the user id; it is percent-encoded so a hostile id cannot change the path.
 * @param payload - the `UpdateUserDTO`: every field is optional and only the changed ones travel.
 * There is no `password` here; password changes are a separate action.
 * @returns The validated `UserDTO` as the API echoes it after the patch.
 */
export async function updateUser(id: string, payload: UpdateUserPayload): Promise<UserDTO> {
  const raw = await httpClient.request<unknown>(`/admin/users/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: payload,
  });

  return userSchema.parse(raw);
}

/**
 * @param id - the user id; it is percent-encoded so a hostile id cannot change the path. The
 * endpoint clears the lock server-side, so the client sends no body.
 * @returns The validated `UnlockUserResponseDTO`; `message` is the API's already translated
 * confirmation text, ready to show in the toast as-is.
 */
export async function unlockUser(id: string): Promise<UnlockUserResponseDTO> {
  const raw = await httpClient.request<unknown>(`/admin/users/${encodeURIComponent(id)}/unlock`, {
    method: "PATCH",
  });

  return unlockUserResponseSchema.parse(raw);
}

/**
 * @param id - the user id; it is percent-encoded so a hostile id cannot change the path.
 * @returns The user's active sessions, each validated against the `ActiveSessionDTO`
 * contract so a drift fails at the fetcher and not in the table.
 */
export async function fetchUserSessions(id: string): Promise<ActiveSessionDTO[]> {
  const raw = await httpClient.request<unknown>(`/admin/users/${encodeURIComponent(id)}/sessions`);

  return z.array(activeSessionSchema).parse(raw);
}

/**
 * @param id - the user id; it is percent-encoded so a hostile id cannot change the path.
 * @param sessionId - the session to revoke, as listed by `fetchUserSessions`. The endpoint
 * answers `{message}` with 200 — not 204 — so there is no body to validate.
 */
export async function revokeUserSession(id: string, sessionId: string): Promise<void> {
  await httpClient.request<unknown>(
    `/admin/users/${encodeURIComponent(id)}/sessions/${encodeURIComponent(sessionId)}`,
    { method: "DELETE" },
  );
}

/**
 * @param id - the user id; it is percent-encoded so a hostile id cannot change the path. The
 * endpoint invalidates every refresh token of that user server-side, so the client sends no
 * body; it answers `{message}` with 200 — not 204 — so there is no body to validate.
 */
export async function logoutAllUserSessions(id: string): Promise<void> {
  await httpClient.request<unknown>(`/admin/users/${encodeURIComponent(id)}/logout-all`, {
    method: "POST",
  });
}

/**
 * @param id - the user id; it is percent-encoded so a hostile id cannot change the path. The
 * endpoint mails the reset link server-side, so the client sends no body.
 * @returns The validated `UserActionResponseDTO`; `message` is the API's already translated
 * confirmation text, ready to show in the toast as-is.
 */
export async function resetUserPassword(id: string): Promise<UserActionResponseDTO> {
  const raw = await httpClient.request<unknown>(
    `/admin/users/${encodeURIComponent(id)}/reset-password`,
    { method: "POST" },
  );

  return userActionResponseSchema.parse(raw);
}

/**
 * @param id - the user id; it is percent-encoded so a hostile id cannot change the path.
 * @param adminPassword - the acting administrator's own password; the endpoint accepts no other
 * step-up, and the affected user neither confirms nor supplies a code.
 * @returns The validated `ResetUserTwoFactorResponseDTO`; the API purges the TOTP secret and the
 * recovery codes server-side and mails the affected user a notice.
 */
export async function resetUserTwoFactor(
  id: string,
  adminPassword: string,
): Promise<ResetUserTwoFactorResponseDTO> {
  const raw = await httpClient.request<unknown>(`/admin/users/${encodeURIComponent(id)}/2fa`, {
    method: "DELETE",
    body: { adminPassword },
  });

  return resetUserTwoFactorResponseSchema.parse(raw);
}

/**
 * @param id - the user id; it is percent-encoded so a hostile id cannot change the path.
 * @param email - the destination address; it becomes the body of the admin-requested email
 * change, which the target user still has to confirm from their inbox.
 * @returns The validated `UserActionResponseDTO`; `message` is the API's already translated
 * confirmation text, ready to show in the toast as-is.
 */
export async function requestUserEmailChange(
  id: string,
  email: string,
): Promise<UserActionResponseDTO> {
  const raw = await httpClient.request<unknown>(
    `/admin/users/${encodeURIComponent(id)}/change-email`,
    { method: "POST", body: { email } },
  );

  return userActionResponseSchema.parse(raw);
}

/**
 * @param id - the user id; it is percent-encoded so a hostile id cannot change the path. The
 * endpoint drops the pending email change server-side, so the client sends no body.
 * @returns The validated `CancelEmailChangeResponseDTO`; `message` is the API's already
 * translated confirmation text, ready to show in the toast as-is.
 */
export async function cancelUserEmailChange(id: string): Promise<CancelEmailChangeResponseDTO> {
  const raw = await httpClient.request<unknown>(
    `/admin/users/${encodeURIComponent(id)}/change-email`,
    { method: "DELETE" },
  );

  return cancelEmailChangeResponseSchema.parse(raw);
}

/**
 * @param id - the user id; it is percent-encoded so a hostile id cannot change the path. The
 * endpoint re-sends the verification email server-side, so the client sends no body.
 * @returns The validated `UserActionResponseDTO`; `message` is the API's already translated
 * confirmation text, ready to show in the toast as-is.
 */
export async function resendUserVerification(id: string): Promise<UserActionResponseDTO> {
  const raw = await httpClient.request<unknown>(
    `/admin/users/${encodeURIComponent(id)}/resend-verification`,
    { method: "POST" },
  );

  return userActionResponseSchema.parse(raw);
}

/**
 * @param id - the user id; it is percent-encoded so a hostile id cannot change the path. The
 * endpoint toggles the active flag server-side, so the client sends no body.
 * @returns The validated `UserDTO` echoing the new `isActive`.
 */
export async function toggleUserActive(id: string): Promise<UserDTO> {
  const raw = await httpClient.request<unknown>(`/admin/users/${encodeURIComponent(id)}/active`, {
    method: "PATCH",
  });

  return userSchema.parse(raw);
}
