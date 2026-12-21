import { useMutation, useQueryClient } from "@tanstack/react-query";

import { AppError, isNetworkFailure } from "@/lib/errors";

import { resetUserTwoFactor } from "../api";
import type { UserDTO } from "../types";
import { userQueryKey } from "./use-user";

const NO_ACTIVE_FACTOR_CODE = "UA-AUTH-012";
const SERVER_ERROR_STATUS = 500;

/**
 * @returns The administrative second-factor removal; the API answers the resulting state, so
 * success seeds the detail cache with it (155 S4) instead of refetching the whole user. A failure
 * whose outcome is unknown — no response at all, or a server error — refetches the detail to
 * reconcile the row with what the server actually did, and `UA-AUTH-012` is authoritative that
 * the factor is already gone, so the cache is corrected without another round trip.
 */
export function useResetUserTwoFactor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, adminPassword }: { id: string; adminPassword: string }) =>
      resetUserTwoFactor(id, adminPassword),
    onSuccess: async (response, { id }) => {
      await queryClient.cancelQueries({ queryKey: userQueryKey(id) });
      queryClient.setQueryData<UserDTO>(userQueryKey(id), (current) =>
        current === undefined
          ? current
          : { ...current, twoFactorEnabled: response.twoFactorEnabled },
      );
    },
    onError: (error, { id }) => {
      if (error instanceof AppError && error.code === NO_ACTIVE_FACTOR_CODE) {
        queryClient.setQueryData<UserDTO>(userQueryKey(id), (current) =>
          current === undefined ? current : { ...current, twoFactorEnabled: false },
        );

        return;
      }

      if (
        isNetworkFailure(error) ||
        (error instanceof AppError &&
          error.status !== undefined &&
          error.status >= SERVER_ERROR_STATUS)
      ) {
        void queryClient.invalidateQueries({ queryKey: userQueryKey(id) });
      }
    },
  });
}
