import { useTranslation } from "react-i18next";

import { Card, CardContent } from "@/components/ui/card";

const BAR_TONES = ["bg-accent-foreground", "bg-primary", "bg-accent"] as const;

interface RolesDistributionCardProps {
  roleDistribution: Record<string, number> | undefined;
  total: number | undefined;
  isError: boolean;
}

/**
 * @param roleDistribution - the per-role counts from `GET /admin/users/metrics`; `undefined`
 * while the request is in flight.
 * @param total - every non-deleted user, the denominator of each bar's share.
 * @param isError - whether the metrics request failed; the retry lives in the KPI block.
 * @returns The role distribution card; it shows a loading state until the counts arrive and an
 * explicit message when they could not be loaded.
 */
export function RolesDistributionCard({
  roleDistribution,
  total,
  isError,
}: RolesDistributionCardProps) {
  const { t } = useTranslation("users");
  const entries = Object.entries(roleDistribution ?? {});

  function shareOf(count: number): string {
    if (total === undefined || total <= 0) {
      return "0%";
    }

    return `${String(Math.round((count / total) * 100))}%`;
  }

  return (
    <Card
      data-testid="role-distribution-card"
      className="border-panel-border bg-panel text-panel-foreground"
    >
      <CardContent className="flex flex-col gap-3 pt-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-medium">{t("list.side.roles.title")}</h2>
          {isError || roleDistribution === undefined ? null : (
            <span className="font-mono text-xs text-muted-foreground">{entries.length}</span>
          )}
        </div>
        {isError ? (
          <p className="text-xs text-muted-foreground">{t("list.metrics.error")}</p>
        ) : roleDistribution === undefined ? (
          <output className="text-xs text-muted-foreground">{t("list.metrics.loading")}</output>
        ) : (
          entries.map(([name, count], index) => (
            <div key={name} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono">{name}</span>
                <span className="tabular-nums text-muted-foreground">{count.toLocaleString()}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-canvas">
                <div
                  data-testid={`role-bar-${name}`}
                  className={`h-1.5 rounded-full ${BAR_TONES[index % BAR_TONES.length]}`}
                  style={{ width: shareOf(count) }}
                />
              </div>
            </div>
          ))
        )}
        <p className="text-[11px] text-muted-foreground">{t("list.side.roles.footnote")}</p>
      </CardContent>
    </Card>
  );
}
