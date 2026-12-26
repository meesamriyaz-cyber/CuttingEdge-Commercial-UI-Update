import React from "react";

/**
 * Clean solid architectural canvas bridging chalk light surfaces and Dal-Slate dark mode.
 * Light mode: crisp cool chalk (#f4f6f8).
 * Dark mode: deep Dal-Slate (#08121b).
 */
export default function SpatialBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-[#f4f6f8] transition-colors duration-500 dark:bg-[#08121b]"
    />
  );
}
