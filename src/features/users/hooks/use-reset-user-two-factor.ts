import { useMutation, useQueryClient } from "@tanstack/react-query";

import { AppError } from "@/lib/errors";

import { resetUserTwoFactor } from "../api";
import type { UserDTO } from "../types";
import { userQueryKey } from "./use-user";

/**
 * @returns The administrative second-factor removal; the API answers the resulting state, so
 * success seeds the detail cache with it (155 S4) instead of refetching the whole user. A network
 * failure leaves the outcome unknown, so it refetches the detail to reconcile the row with what
 * the server actually did.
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
      if (error instanceof AppError && error.status === undefined) {
        void queryClient.invalidateQueries({ queryKey: userQueryKey(id) });
      }
    },
  });
}
