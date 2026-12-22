import { useQuery } from "@tanstack/react-query";

import { fetchUserMetrics } from "../api";

export const USER_METRICS_QUERY_KEY = ["admin", "users", "metrics"] as const;

export function useUserMetrics() {
  return useQuery({
    queryKey: USER_METRICS_QUERY_KEY,
    queryFn: fetchUserMetrics,
  });
}
