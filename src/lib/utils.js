import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** shadcn/ui class-name helper: conditional classes + Tailwind merging. */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
