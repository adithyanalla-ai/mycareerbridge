"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const BUILD_YEAR = new Date().getFullYear();

/** Visitor's current year — the client value replaces the build-time year on hydration. */
export default function CurrentYear() {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => BUILD_YEAR
  );
  return <>{year}</>;
}
