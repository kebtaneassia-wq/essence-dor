import * as React from "react";
import * as RechartsPrimitive from "recharts";

import { cn } from "@/lib/utils";
import { useChart } from "./chart-context";
import { getChartPayloadConfig, type ChartConfig } from "./chart-types";

// Tooltip internals are split into small row components so ChartTooltipContent below stays
// readable; each keeps the exact props Recharts hands to a custom tooltip.
type TooltipProps = React.ComponentProps<typeof RechartsPrimitive.Tooltip>;
type TooltipItem = NonNullable<TooltipProps["payload"]>[number];

export const ChartTooltip = RechartsPrimitive.Tooltip;

// Shape is driven by --color-bg/--color-border so one element covers dots, lines and the
// dashed variant (zero width plus a dashed border).
function TooltipIndicator({
  indicator,
  indicatorColor,
  nestLabel,
}: {
  indicator: "line" | "dot" | "dashed";
  indicatorColor: unknown;
  nestLabel: boolean;
}) {
  return (
    <div
      className={cn("shrink-0 rounded-[2px] border-(--color-border) bg-(--color-bg)", {
        "h-2.5 w-2.5": indicator === "dot",
        "w-1": indicator === "line",
        "w-0 border-[1.5px] border-dashed bg-transparent": indicator === "dashed",
        "my-0.5": nestLabel && indicator === "dashed",
      })}
      style={
        {
          "--color-bg": indicatorColor,
          "--color-border": indicatorColor,
        } as React.CSSProperties
      }
    />
  );
}

function TooltipRowDetails({
  hideIndicator,
  indicator,
  indicatorColor,
  item,
  itemConfig,
  nestLabel,
  tooltipLabel,
}: {
  hideIndicator: boolean;
  indicator: "line" | "dot" | "dashed";
  indicatorColor: unknown;
  item: TooltipItem;
  itemConfig: ReturnType<typeof getChartPayloadConfig>;
  nestLabel: boolean;
  tooltipLabel: React.ReactNode;
}) {
  return (
    <>
      {/* A configured icon replaces the indicator entirely; hideIndicator only suppresses
          the generated swatch. */}
      {itemConfig?.icon ? (
        <itemConfig.icon />
      ) : (
        !hideIndicator && (
          <TooltipIndicator
            indicator={indicator}
            indicatorColor={indicatorColor}
            nestLabel={nestLabel}
          />
        )
      )}
      <div
        className={cn(
          "flex flex-1 justify-between leading-none",
          nestLabel ? "items-end" : "items-center",
        )}
      >
        <div className="grid gap-1.5">
          {nestLabel ? tooltipLabel : null}
          <span className="text-muted-foreground">{itemConfig?.label || item.name}</span>
        </div>
        {item.value && (
          <span className="font-mono font-medium tabular-nums text-foreground">
            {item.value.toLocaleString()}
          </span>
        )}
      </div>
    </>
  );
}

function TooltipRow({
  color,
  config,
  formatter,
  hideIndicator,
  indicator,
  index,
  item,
  nameKey,
  nestLabel,
  tooltipLabel,
}: {
  color?: string | undefined;
  config: ChartConfig;
  formatter?: TooltipProps["formatter"] | undefined;
  hideIndicator: boolean;
  indicator: "line" | "dot" | "dashed";
  index: number;
  item: TooltipItem;
  nameKey?: string | undefined;
  nestLabel: boolean;
  tooltipLabel: React.ReactNode;
}) {
  // Key lookup order mirrors the legend: nameKey, then the series name/dataKey.
  const key = `${nameKey || item.name || item.dataKey || "value"}`;
  const itemConfig = getChartPayloadConfig(config, item, key);
  // Explicit tooltip color prop > payload fill > the series stroke Recharts reports.
  const indicatorColor = color || item.payload?.fill || item.color;

  return (
    <div
      className={cn(
        "flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground",
        indicator === "dot" && "items-center",
      )}
    >
      {formatter && item.value !== undefined && item.name ? (
        formatter(item.value, item.name, item, index, item.payload)
      ) : (
        <TooltipRowDetails
          hideIndicator={hideIndicator}
          indicator={indicator}
          indicatorColor={indicatorColor}
          item={item}
          itemConfig={itemConfig}
          nestLabel={nestLabel}
          tooltipLabel={tooltipLabel}
        />
      )}
    </div>
  );
}

// Returns the rendered label node (not a string) so labelFormatter can emit JSX.
function useChartTooltipLabel({
  hideLabel,
  label,
  labelFormatter,
  labelClassName,
  labelKey,
  payload,
}: {
  hideLabel: boolean;
  label?: unknown;
  labelFormatter?: TooltipProps["labelFormatter"] | undefined;
  labelClassName?: string | undefined;
  labelKey?: string | undefined;
  payload?: TooltipItem[] | undefined;
}) {
  const { config } = useChart();

  return React.useMemo(() => {
    if (hideLabel || !payload?.length) {
      return null;
    }

    const [item] = payload;
    const key = `${labelKey || item?.dataKey || item?.name || "value"}`;
    const itemConfig = getChartPayloadConfig(config, item, key);
    // Without an explicit labelKey, a string label is Recharts' raw axis value: translate it
    // through the config, otherwise use the series' own resolved label.
    const value =
      !labelKey && typeof label === "string"
        ? config[label as keyof typeof config]?.label || label
        : itemConfig?.label;

    if (labelFormatter) {
      return (
        <div className={cn("font-medium", labelClassName)}>{labelFormatter(value, payload)}</div>
      );
    }

    if (!value) {
      return null;
    }

    return <div className={cn("font-medium", labelClassName)}>{value}</div>;
  }, [label, labelFormatter, payload, hideLabel, labelClassName, config, labelKey]);
}

export const ChartTooltipContent = React.forwardRef<
  HTMLDivElement,
  TooltipProps &
    React.ComponentProps<"div"> & {
      hideLabel?: boolean;
      hideIndicator?: boolean;
      indicator?: "line" | "dot" | "dashed";
      nameKey?: string;
      labelKey?: string;
    }
>(
  (
    {
      active,
      payload,
      className,
      indicator = "dot",
      hideLabel = false,
      hideIndicator = false,
      label,
      labelFormatter,
      labelClassName,
      formatter,
      color,
      nameKey,
      labelKey,
    },
    ref,
  ) => {
    const { config } = useChart();
    const tooltipLabel = useChartTooltipLabel({
      hideLabel,
      label,
      labelFormatter,
      labelClassName,
      labelKey,
      payload,
    });

    // Recharts keeps the tooltip mounted while hidden; both flags must clear before render.
    if (!active || !payload?.length) {
      return null;
    }

    // A lone non-dot series has nothing to compare against, so its label nests into that row.
    const nestLabel = payload.length === 1 && indicator !== "dot";

    return (
      <div
        ref={ref}
        className={cn(
          "grid min-w-[8rem] items-start gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl",
          className,
        )}
      >
        {!nestLabel ? tooltipLabel : null}
        <div className="grid gap-1.5">
          {payload
            // "none" entries are Recharts helper series and must not appear as rows.
            .filter((item) => item.type !== "none")
            .map((item, index) => (
              <TooltipRow
                key={item.dataKey}
                color={color}
                config={config}
                formatter={formatter}
                hideIndicator={hideIndicator}
                indicator={indicator}
                index={index}
                item={item}
                nameKey={nameKey}
                nestLabel={nestLabel}
                tooltipLabel={tooltipLabel}
              />
            ))}
        </div>
      </div>
    );
  },
);
ChartTooltipContent.displayName = "ChartTooltip";
