"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getYear = () => String(new Date().getFullYear());

/** Copyright year computed in the browser so it never goes stale on a statically built page. */
export default function CurrentYear() {
  const year = useSyncExternalStore(subscribe, getYear, getYear);
  return <span suppressHydrationWarning>{year}</span>;
}
