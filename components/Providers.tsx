"use client";

import { MotionConfig } from "framer-motion";
import { useEffect } from "react";
import { captureAttribution } from "@/lib/attribution";
import { initTracking } from "@/lib/tracking";
import ConsentBanner from "@/components/ConsentBanner";

export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    captureAttribution();
    initTracking();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {children}
      <ConsentBanner />
    </MotionConfig>
  );
}
