import * as React from "react";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";

// DayPicker component overrides used by <Calendar />; each keeps the library's props intact and
// only changes markup/classes, so callers can still replace them per instance.
export function CalendarRoot({
  className,
  rootRef,
  ...props
}: React.ComponentProps<"div"> & {
  // DayPicker hands its container ref through a prop rather than forwardRef.
  rootRef?: React.Ref<HTMLDivElement>;
}) {
  return <div data-slot="calendar" ref={rootRef} className={cn(className)} {...props} />;
}

export function CalendarChevron({
  className,
  orientation,
  ...props
}: React.ComponentProps<"svg"> & {
  orientation?: "left" | "right" | "up" | "down";
}) {
  // One slot covers prev/next nav and the dropdown caret: left/right pick the direction,
  // anything else falls through to the caret icon.
  if (orientation === "left") {
    return <ChevronLeftIcon className={cn("size-4", className)} {...props} />;
  }

  if (orientation === "right") {
    return <ChevronRightIcon className={cn("size-4", className)} {...props} />;
  }

  return <ChevronDownIcon className={cn("size-4", className)} {...props} />;
}

export function CalendarWeekNumber({ children, ...props }: React.ComponentProps<"td">) {
  return (
    <td {...props}>
      <div className="flex size-(--cell-size) items-center justify-center text-center">
        {children}
      </div>
    </td>
  );
}
