"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/** Subtle desktop-only parallax for editorial photographs. */
export default function ParallaxImage({
  src,
  alt,
  sizes,
  className = "",
  imgClassName = "object-cover",
  strength = 40,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-strength / 2, strength / 2]);
  const active = desktop && !reduce;

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div style={active ? { y, scale: 1.08 } : undefined} className="pointer-events-none absolute inset-0">
        <Image src={src} alt={alt} fill sizes={sizes} quality={80} className={imgClassName} />
      </motion.div>
    </div>
  );
}
