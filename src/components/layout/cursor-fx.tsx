"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Soft spotlight + trailing cursor for the public site.
 * Disabled on coarse pointers and when reduced motion is preferred.
 */
export function CursorFX() {
  const spotRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(fine && !reduce);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let raf = 0;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX - 4}px, ${targetY - 4}px, 0)`;
      }
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      if (spotRef.current) {
        spotRef.current.style.transform = `translate3d(${currentX - 220}px, ${currentY - 220}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={spotRef}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[60] h-[440px] w-[440px] rounded-full opacity-40 mix-blend-screen"
        style={{
          background:
            "radial-gradient(circle, rgba(25,230,176,0.28) 0%, rgba(61,139,253,0.12) 35%, transparent 68%)",
        }}
      />
      <div
        ref={dotRef}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[61] h-2 w-2 rounded-full bg-[var(--color-accent)] shadow-[0_0_18px_rgba(25,230,176,0.9)]"
      />
    </>
  );
}
