"use client";

import * as React from "react";
import { DayPicker, getDefaultClassNames } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { getCalendarClassNames } from "@/components/ui/calendar-class-names";
import {
  CalendarChevron,
  CalendarRoot,
  CalendarWeekNumber,
} from "@/components/ui/calendar-components";
import { CalendarDayButton } from "@/components/ui/calendar-day-button";

// Thin wrapper over react-day-picker's DayPicker: styling is delegated to the split helper
// modules, so this component only wires defaults and override order.
function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
}) {
  const defaultClassNames = getDefaultClassNames();

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "bg-background group/calendar p-3 [--cell-size:2rem] [[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:bg-transparent",
        // String.raw keeps the backslash-escaped class selector intact for Tailwind; both
        // rules mirror the chevrons for right-to-left locales.
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className,
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) => date.toLocaleString("default", { month: "short" }),
        ...formatters,
      }}
      classNames={getCalendarClassNames({
        buttonVariant,
        captionLayout,
        classNames,
        defaultClassNames,
      })}
      components={{
        // Custom slots carry our data attributes and button styling; spreading `components`
        // last keeps caller overrides authoritative.
        Root: CalendarRoot,
        Chevron: CalendarChevron,
        DayButton: CalendarDayButton,
        WeekNumber: CalendarWeekNumber,
        ...components,
      }}
      {...props}
    />
  );
}

// CalendarDayButton is re-exported so cell overrides can be imported from here too.
export { Calendar, CalendarDayButton };
