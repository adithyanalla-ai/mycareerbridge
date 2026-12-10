import Image from "next/image";

/**
 * Brand logo. Uses the supplied artwork only:
 *  - "horizontal": symbol + wordmark lockup built from the original pixels
 *    (for the compact header). Switch to "stacked" if you prefer the
 *    original stacked arrangement everywhere.
 *  - "stacked": the original logo, background removed.
 */
export default function Logo({
  variant = "horizontal",
  className = "",
  priority = false,
  height = 40,
}: {
  variant?: "horizontal" | "stacked";
  className?: string;
  priority?: boolean;
  height?: number;
}) {
  if (variant === "stacked") {
    const w = Math.round((height * 821) / 597);
    return (
      <Image
        src="/brand/mycareerbridge-logo.png"
        alt="MyCareerBridge"
        width={w}
        height={height}
        priority={priority}
        className={className}
        style={{ width: w, height: "auto" }}
      />
    );
  }
  const w = Math.round((height * 1056) / 240);
  return (
    <Image
      src="/brand/mycareerbridge-logo-horizontal.png"
      alt="MyCareerBridge"
      width={w}
      height={height}
      priority={priority}
      className={className}
      style={{ height: "auto" }}
      sizes={`${w}px`}
    />
  );
}
