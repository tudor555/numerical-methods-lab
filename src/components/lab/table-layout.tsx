"use client";

import { useSyncExternalStore, type ReactNode } from "react";

/** Phone widths, the same as Tailwind's `max-sm:` variant. */
const PHONE_QUERY = "(width < 40rem)";
/** Phone and tablet widths, the same as Tailwind's `max-lg:` variant. */
const BELOW_LARGE_QUERY = "(width < 64rem)";

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** True on a phone, where iteration tables show each row as a card. False on the server. */
export function useIsPhone(): boolean {
  return useMediaQuery(PHONE_QUERY);
}

/** True on a phone or tablet, where a wide comparison table shows each row as a card. */
export function useIsBelowLarge(): boolean {
  return useMediaQuery(BELOW_LARGE_QUERY);
}

/**
 * Classes that turn an iteration table into one card per row on a phone: the header row hides,
 * and each cell puts its column label (see {@link CellLabel}) on the left and its value on the right.
 */
export const CARD_LAYOUT = {
  table: "max-sm:block",
  header: "max-sm:hidden",
  body: "max-sm:block",
  row: "max-sm:block max-sm:py-2",
  // Cells don't wrap in a table; in a card the label must, or a long method name pushes the value out.
  cell: "max-sm:flex max-sm:items-start max-sm:justify-between max-sm:gap-4 max-sm:py-1 max-sm:whitespace-normal",
} as const;

/** {@link CARD_LAYOUT} up to tablet widths, for tables too wide for a tablet (4+ method columns). */
export const WIDE_CARD_LAYOUT = {
  table: "max-lg:block",
  header: "max-lg:hidden",
  body: "max-lg:block",
  row: "max-lg:block max-lg:py-2",
  cell: "max-lg:flex max-lg:items-start max-lg:justify-between max-lg:gap-4 max-lg:py-1 max-lg:whitespace-normal",
} as const;

/** A cell's column label, shown inside the cell only on a phone, where the header row is hidden. */
export function CellLabel({ phone, children }: { phone: boolean; children: ReactNode }) {
  if (!phone) return null;
  return <span className="text-muted-foreground text-left font-sans">{children}</span>;
}
