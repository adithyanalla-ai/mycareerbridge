"use client";

import { useInView } from "framer-motion";
import { useEffect, type RefObject } from "react";
import { trackViewContent } from "@/lib/tracking";

/** Fires a single ViewContent event when a key service section is meaningfully in view. */
export function useViewContent(ref: RefObject<HTMLElement | null>, name: string) {
  const inView = useInView(ref, { once: true, amount: 0.35 });
  useEffect(() => {
    if (inView) trackViewContent(name);
  }, [inView, name]);
}
