import * as React from "react";
import { DayPicker, getDefaultClassNames } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";

// Kept out of calendar.tsx so the DayPicker element stays readable; every slot merges our
// classes with react-day-picker defaults, and caller `classNames` spreads last to override.
type CalendarProps = React.ComponentProps<typeof DayPicker>;
type CalendarClassNames = NonNullable<CalendarProps["classNames"]>;
type CalendarDefaultClassNames = ReturnType<typeof getDefaultClassNames>;
type CalendarButtonVariant = React.ComponentProps<typeof Button>["variant"];

function getCalendarStructureClassNames(
  defaultClassNames: CalendarDefaultClassNames,
  navButtonClassNames: string,
): CalendarClassNames {
  return {
    root: cn("w-fit", defaultClassNames.root),
    months: cn("relative flex flex-col gap-4 md:flex-row", defaultClassNames.months),
    month: cn("flex w-full flex-col gap-4", defaultClassNames.month),
    nav: cn(
      "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
      defaultClassNames.nav,
    ),
    button_previous: navButtonClassNames,
    button_next: navButtonClassNames,
    month_caption: cn(
      "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
      defaultClassNames.month_caption,
    ),
    dropdowns: cn(
      "flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium",
      defaultClassNames.dropdowns,
    ),
    dropdown_root: cn(
      "has-focus:border-ring border-input shadow-xs has-focus:ring-ring/50 has-focus:ring-[3px] relative rounded-md border",
      defaultClassNames.dropdown_root,
    ),
    dropdown: cn("bg-popover absolute inset-0 opacity-0", defaultClassNames.dropdown),
  };
}

// Dropdown captions render the label inside a styled trigger, plain labels do not.
function getCalendarCaptionClassNames(
  captionLayout: CalendarProps["captionLayout"],
  defaultClassNames: CalendarDefaultClassNames,
): CalendarClassNames {
  return {
    caption_label: cn(
      "select-none font-medium",
      captionLayout === "label"
        ? "text-sm"
        : "[&>svg]:text-muted-foreground flex h-8 items-center gap-1 rounded-md pl-2 pr-1 text-sm [&>svg]:size-3.5",
      defaultClassNames.caption_label,
    ),
  };
}

function getCalendarGridClassNames(
  defaultClassNames: CalendarDefaultClassNames,
): CalendarClassNames {
  return {
    table: "w-full border-collapse",
    weekdays: cn("flex", defaultClassNames.weekdays),
    weekday: cn(
      "text-muted-foreground flex-1 select-none rounded-md text-[0.8rem] font-normal",
      defaultClassNames.weekday,
    ),
    week: cn("mt-2 flex w-full", defaultClassNames.week),
    week_number_header: cn("w-(--cell-size) select-none", defaultClassNames.week_number_header),
    week_number: cn(
      "text-muted-foreground select-none text-[0.8rem]",
      defaultClassNames.week_number,
    ),
    day: cn(
      // The first/last-cell rules square off a selected range; only the day wrapper knows its
      // position in the row.
      "group/day relative aspect-square h-full w-full select-none p-0 text-center [&:first-child[data-selected=true]_button]:rounded-l-md [&:last-child[data-selected=true]_button]:rounded-r-md",
      defaultClassNames.day,
    ),
    range_start: cn("bg-accent rounded-l-md", defaultClassNames.range_start),
    range_middle: cn("rounded-none", defaultClassNames.range_middle),
    range_end: cn("bg-accent rounded-r-md", defaultClassNames.range_end),
    today: cn(
      // A selected day already owns its background, so drop the "today" rounding to avoid a
      // visible seam inside a range.
      "bg-accent text-accent-foreground rounded-md data-[selected=true]:rounded-none",
      defaultClassNames.today,
    ),
    outside: cn(
      "text-muted-foreground aria-selected:text-muted-foreground",
      defaultClassNames.outside,
    ),
    disabled: cn("text-muted-foreground opacity-50", defaultClassNames.disabled),
    hidden: cn("invisible", defaultClassNames.hidden),
  };
}

export function getCalendarClassNames({
  buttonVariant = "ghost",
  captionLayout = "label",
  classNames,
  defaultClassNames,
}: {
  // Optional props are typed `| undefined` explicitly: under exactOptionalPropertyTypes a
  // missing key may not be assigned to an optional one, and Calendar forwards them as-is.
  buttonVariant?: CalendarButtonVariant | undefined;
  captionLayout?: CalendarProps["captionLayout"] | undefined;
  classNames?: CalendarClassNames | undefined;
  defaultClassNames: CalendarDefaultClassNames;
}): CalendarClassNames {
  // DayPicker names the controls separately even though both chevrons share the same button style.
  const navButtonClassNames = cn(
    buttonVariants({ variant: buttonVariant }),
    "h-(--cell-size) w-(--cell-size) select-none p-0 aria-disabled:opacity-50",
  );

  return {
    ...getCalendarStructureClassNames(defaultClassNames, navButtonClassNames),
    ...getCalendarCaptionClassNames(captionLayout, defaultClassNames),
    ...getCalendarGridClassNames(defaultClassNames),
    ...classNames,
  };
}
