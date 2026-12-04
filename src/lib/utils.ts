import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge conditional class names, then let tailwind-merge drop conflicting duplicates so callers
 *  can override a component's base utilities (padding, colors) without editing it. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
