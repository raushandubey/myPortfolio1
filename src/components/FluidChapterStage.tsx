"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

interface FluidChapterStageProps {
  children: React.ReactNode;
  id?: string;
  dataWorld?: string;
  className?: string;
}

export function FluidChapterStage({
  children,
  id,
  dataWorld,
  className = "",
}: FluidChapterStageProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "start 26%"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.4, 1], [0.28, 0.92, 1]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [46, 0]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [7, 0]);

  return (
    <section
      ref={ref}
      id={id}
      data-world={dataWorld}
      style={{ perspective: "1400px" }}
      className={className}
    >
      <motion.div
        style={{
          opacity,
          scale,
          y,
          rotateX,
          transformStyle: "preserve-3d",
        }}
      >
        {children}
      </motion.div>
    </section>
  );
}
