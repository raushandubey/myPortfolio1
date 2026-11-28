"use client";

import React, { useRef } from "react";

interface LiquidGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: "panel" | "pill" | "inset" | "refract";
  tilt3D?: boolean;
  className?: string;
}

export function LiquidGlass({
  children,
  variant = "panel",
  tilt3D = false,
  className = "",
  onPointerMove,
  onPointerLeave,
  style,
  ...rest
}: LiquidGlassProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      el.style.setProperty("--gx", `${px}px`);
      el.style.setProperty("--gy", `${py}px`);
      el.style.setProperty("--g-active", "1");

      if (tilt3D && rect.width > 0 && rect.height > 0) {
        const nx = (px / rect.width - 0.5) * 2;
        const ny = (py / rect.height - 0.5) * 2;
        el.style.setProperty("--rx", `${(-ny * 3.2).toFixed(2)}deg`);
        el.style.setProperty("--ry", `${(nx * 3.8).toFixed(2)}deg`);
        el.style.setProperty("--tz", "8px");
      }
    }
    onPointerMove?.(e);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (el) {
      el.style.setProperty("--g-active", "0");
      if (tilt3D) {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
        el.style.setProperty("--tz", "0px");
      }
    }
    onPointerLeave?.(e);
  };

  const variantClass =
    variant === "refract"
      ? "apple-glass-pill apple-glass-refract"
      : variant === "pill"
        ? "apple-glass-pill"
        : variant === "inset"
          ? "apple-glass-inset"
          : "apple-glass";

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={style}
      className={`${variantClass} ${tilt3D ? "spatial-tilt-3d" : ""} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
