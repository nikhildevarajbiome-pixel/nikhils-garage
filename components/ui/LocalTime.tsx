"use client";

import { useSyncExternalStore } from "react";
import { siteConfig } from "@/lib/site";

const formatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: siteConfig.timeZone,
});

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 15_000);
  return () => window.clearInterval(id);
}

const getSnapshot = () => formatter.format(new Date());
// Empty on the server so the markup never mismatches during hydration.
const getServerSnapshot = () => "";

/** Bengaluru local time (Asia/Kolkata). */
export default function LocalTime({ className }: { className?: string }) {
  const time = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return (
    <span className={className} suppressHydrationWarning>
      {time ? `${time} IST` : " "}
    </span>
  );
}
