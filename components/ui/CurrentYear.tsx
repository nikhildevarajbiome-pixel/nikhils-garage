"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
// Shows 2027 at the earliest (as requested), then follows the calendar from 2028 on.
const MIN_YEAR = 2027;
const getYear = () => String(Math.max(MIN_YEAR, new Date().getFullYear()));

/** Copyright year computed in the browser so it never goes stale on a statically built page. */
export default function CurrentYear() {
  const year = useSyncExternalStore(subscribe, getYear, getYear);
  return <span suppressHydrationWarning>{year}</span>;
}
