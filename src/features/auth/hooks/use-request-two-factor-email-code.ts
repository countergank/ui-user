import { useMutation } from "@tanstack/react-query";

import { requestTwoFactorEmailCode } from "../api";

export function useRequestTwoFactorEmailCode() {
  return useMutation({
    mutationFn: (challengeToken: string) => requestTwoFactorEmailCode(challengeToken),
    retry: false,
  });
}
