import React, { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

/**
 * Reusable 3D perspective tilt card with Dal/Saffron specular sheen.
 * Respects prefers-reduced-motion.
 */
export default function SpatialTiltCard({
  children,
  className = "",
  maxTilt = 6,
  glare = true,
  onClick,
  as = "div",
}) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springCfg = { stiffness: 260, damping: 26, mass: 0.5 };
  const rotateX = useSpring(
    useTransform(mouseY, [0, 1], [maxTilt, -maxTilt]),
    springCfg
  );
  const rotateY = useSpring(
    useTransform(mouseX, [0, 1], [-maxTilt, maxTilt]),
    springCfg
  );

  const glareX = useTransform(mouseX, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(mouseY, [0, 1], ["0%", "100%"]);
  const glareBg = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `radial-gradient(420px circle at ${x} ${y}, rgba(56,163,204,0.14), rgba(245,158,11,0.06) 38%, transparent 72%)`
  );

  const handleMouseMove = (e) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    const py = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
    mouseX.set(px);
    mouseY.set(py);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const MotionTag = as === "article" ? motion.article : motion.div;

  return (
    <div className="perspective-1200">
      <MotionTag
        ref={ref}
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        className={`relative will-change-transform ${className}`}
      >
        {glare && !prefersReduced && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-300"
            style={{
              background: glareBg,
              opacity: hovered ? 1 : 0,
            }}
          />
        )}
        <div className="relative z-0 h-full">{children}</div>
      </MotionTag>
    </div>
  );
}
