import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ListRefreshButtonProps {
  label: string;
  onRefresh: () => void;
  isRefreshing?: boolean;
  className?: string;
}

/**
 * @param label - accessible name and tooltip; the icon alone does not say what it refreshes.
 * @param isRefreshing - disables the control and spins the icon while the request is in flight.
 * @param className - sizing overrides for tighter surfaces such as a side card header; the
 * default icon button size stays untouched for the page headers.
 */
export function ListRefreshButton({
  label,
  onRefresh,
  isRefreshing = false,
  className,
}: ListRefreshButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn(className)}
      aria-label={label}
      title={label}
      onClick={onRefresh}
      disabled={isRefreshing}
    >
      <RefreshCw aria-hidden="true" className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
    </Button>
  );
}
