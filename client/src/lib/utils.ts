import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Joins Tailwind class names together. If two classes clash (e.g. "p-2" and
// "p-4") the last one wins. The components in components/ui use this a lot.
export function cn(...classNames: ClassValue[]) {
  return twMerge(clsx(classNames));
}

// Adds commas to big numbers: 12500 -> "12,500".
// The pattern finds every spot that has a group of 3 digits after it.
export function numberWithCommas(value: number | string) {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
