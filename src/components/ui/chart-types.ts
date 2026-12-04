import type * as React from "react";

// Theme keys double as CSS class prefixes, so the light entry is intentionally empty.
export const CHART_THEMES = { light: "", dark: ".dark" } as const;

// A series may pin a flat color or per-theme colors, never both — the `theme?: never`
// arms make that exclusive union enforceable in chart configs.
export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode;
    icon?: React.ComponentType;
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof CHART_THEMES, string> }
  );
};

// Recharts supplies payload objects whose keys are selected dynamically from chart data.
export function getChartPayloadConfig(config: ChartConfig, payload: unknown, key: string) {
  if (typeof payload !== "object" || payload === null) {
    return undefined;
  }

  const payloadPayload =
    "payload" in payload && typeof payload.payload === "object" && payload.payload !== null
      ? payload.payload
      : undefined;

  let configLabelKey: string = key;

  // Prefer the row's own value for `key` (e.g. nameKey="category") before falling back to
  // the nested payload row, which is where Recharts keeps the original datum.
  if (key in payload && typeof payload[key as keyof typeof payload] === "string") {
    configLabelKey = payload[key as keyof typeof payload] as string;
  } else if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key as keyof typeof payloadPayload] === "string"
  ) {
    configLabelKey = payloadPayload[key as keyof typeof payloadPayload] as string;
  }

  // Last resort on the raw key covers series whose dataKey differs from their config entry.
  return configLabelKey in config ? config[configLabelKey] : config[key as keyof typeof config];
}
