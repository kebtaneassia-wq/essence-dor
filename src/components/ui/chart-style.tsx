import * as React from "react";

import { CHART_THEMES, type ChartConfig } from "./chart-types";

// Chart ids and colors come from application configuration; validate both before
// placing them in a CSS rule so a custom configuration cannot escape the selector.
const SAFE_CSS_IDENTIFIER = /^[A-Za-z0-9_-]+$/;
const SAFE_CSS_COLOR =
  /^(?:#[0-9a-fA-F]{3,8}|(?:rgb|rgba|hsl|hsla)\([0-9a-zA-Z%,.\s/]+?\)|var\(--[A-Za-z0-9_-]+(?:,[^)]+)?\)|[a-zA-Z]+)$/;

// Length cap blocks absurdly long strings; the regexes below do the real validation.
function toSafeCssColor(color: unknown): string | null {
  if (typeof color !== "string") return null;

  const safeColor = color.trim();

  return safeColor.length > 0 && safeColor.length <= 160 && SAFE_CSS_COLOR.test(safeColor)
    ? safeColor
    : null;
}

export function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  if (!SAFE_CSS_IDENTIFIER.test(id)) {
    return null;
  }

  const colorConfig = Object.entries(config).flatMap(([key, itemConfig]) => {
    // A series key becomes part of a CSS property name, so it must be identifier-safe.
    if (!SAFE_CSS_IDENTIFIER.test(key)) {
      return [];
    }

    const themeColors = Object.entries(CHART_THEMES).flatMap(([theme, prefix]) => {
      const color = toSafeCssColor(itemConfig.theme?.[theme as keyof typeof CHART_THEMES]);

      return color ? [[prefix, color] as const] : [];
    });

    const defaultColor = toSafeCssColor(itemConfig.color);

    // Drop the whole series when nothing survived validation — an empty declaration block
    // would emit a rule that renders no color anyway.
    return themeColors.length > 0 || defaultColor ? [{ key, themeColors, defaultColor }] : [];
  });

  if (!colorConfig.length) {
    return null;
  }

  const css = Object.entries(CHART_THEMES)
    .map(([, prefix]) => {
      const declarations = colorConfig.flatMap(({ key, themeColors, defaultColor }) => {
        // Per-theme value wins; otherwise reuse the flat color for both themes.
        const color =
          themeColors.find(([themePrefix]) => themePrefix === prefix)?.[1] ?? defaultColor;

        return color ? [`  --color-${key}: ${color};`] : [];
      });

      return declarations.length
        ? `${prefix} [data-chart=${id}] {\n${declarations.join("\n")}\n}`
        : "";
    })
    .join("\n");

  if (!css.trim()) {
    return null;
  }

  return <style>{css}</style>;
}
