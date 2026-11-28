"use client";

import { motion } from "motion/react";

interface LiquidWallpaperProps {
  theme: "light" | "dark";
}

export function LiquidWallpaper({ theme }: LiquidWallpaperProps) {
  const isLight = theme === "light";

  return (
    <>
      {/* Optical Refraction Lens SVG Definition (used on Floating Docks/Capsules) */}
      <svg className="pointer-events-none fixed h-0 w-0 opacity-0" aria-hidden="true">
        <defs>
          <filter
            id="apple-liquid-refract"
            x="-10%"
            y="-10%"
            width="120%"
            height="120%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014 0.018"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="2.5" result="smoothNoise" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="smoothNoise"
              scale="10"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Layer 0: Vibrant Apple Studio / iOS 26 Fluid Mesh Wallpaper */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-700"
        style={{
          background: isLight
            ? "radial-gradient(90% 80% at 15% 15%, #bae6fd 0%, transparent 55%), radial-gradient(85% 75% at 88% 18%, #ddd6fe 0%, transparent 56%), radial-gradient(80% 70% at 52% 88%, #a7f3d0 0%, transparent 60%), linear-gradient(155deg, #e0eeff 0%, #f1f5ff 50%, #dff7f5 100%)"
            : "radial-gradient(80% 70% at 15% 18%, rgba(14, 116, 144, 0.36) 0%, transparent 60%), radial-gradient(75% 65% at 85% 20%, rgba(99, 102, 241, 0.32) 0%, transparent 58%), radial-gradient(70% 60% at 50% 85%, rgba(16, 185, 129, 0.24) 0%, transparent 62%), linear-gradient(160deg, #040814 0%, #071024 55%, #050a18 100%)",
        }}
        aria-hidden="true"
      >
        {/* Electric Sky Orb */}
        <motion.div
          animate={{ x: [0, 75, -20, 0], y: [0, 50, -30, 0], scale: [1, 1.12, 0.96, 1] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-24 -top-24 h-[560px] w-[560px] rounded-full blur-[95px]"
          style={{
            background: isLight
              ? "radial-gradient(circle, rgba(14, 165, 233, 0.72) 0%, rgba(56, 189, 248, 0.25) 60%, transparent 75%)"
              : "radial-gradient(circle, rgba(56, 189, 248, 0.55) 0%, transparent 72%)",
          }}
        />

        {/* Prism Violet / Magenta Orb */}
        <motion.div
          animate={{ x: [0, -80, 30, 0], y: [0, 70, -25, 0], scale: [1, 1.08, 1.14, 1] }}
          transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-28 top-[12%] h-[580px] w-[580px] rounded-full blur-[100px]"
          style={{
            background: isLight
              ? "radial-gradient(circle, rgba(139, 92, 246, 0.64) 0%, rgba(236, 72, 153, 0.28) 58%, transparent 76%)"
              : "radial-gradient(circle, rgba(129, 140, 248, 0.48) 0%, transparent 72%)",
          }}
        />

        {/* Solar Amber / Mint Refraction Blob */}
        <motion.div
          animate={{ x: [0, 60, -60, 0], y: [0, -50, 40, 0], scale: [1, 1.15, 0.94, 1] }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[-140px] left-[28%] h-[600px] w-[600px] rounded-full blur-[105px]"
          style={{
            background: isLight
              ? "radial-gradient(circle, rgba(16, 185, 129, 0.56) 0%, rgba(245, 158, 11, 0.28) 56%, transparent 74%)"
              : "radial-gradient(circle, rgba(var(--world-accent-rgb), 0.44) 0%, transparent 72%)",
          }}
        />

        {/* Subtle Optical Dot Matrix */}
        <div
          className="absolute inset-0 opacity-45"
          style={{
            backgroundImage: isLight
              ? "radial-gradient(rgba(15, 23, 42, 0.14) 1px, transparent 1px)"
              : "radial-gradient(rgba(148, 163, 184, 0.16) 1px, transparent 1px)",
            backgroundSize: "30px 30px",
            maskImage: "radial-gradient(ellipse at center, rgba(0,0,0,0.85) 20%, transparent 82%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, rgba(0,0,0,0.85) 20%, transparent 82%)",
          }}
        />
      </div>
    </>
  );
}
