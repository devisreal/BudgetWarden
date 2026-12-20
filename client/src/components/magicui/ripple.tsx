import { motion } from "motion/react";
import type { ReactNode } from "react";

type RippleProps = {
  mainCircleSize: number; // width of the smallest circle, in pixels
  mainCircleOpacity: number; // how visible the smallest circle is (0 to 1)
  numCircles: number;
};

// The circles behind the title on the home page.
// Each circle is bigger and fainter than the one before it.
export function Ripple({
  mainCircleSize,
  mainCircleOpacity,
  numCircles,
}: RippleProps) {
  const circles: ReactNode[] = []; // ReactNode = anything React can show

  for (let i = 0; i < numCircles; i++) {
    const size = mainCircleSize + i * 70;

    circles.push(
      <div
        key={i}
        className="absolute animate-ripple rounded-full border bg-foreground/25"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          opacity: mainCircleOpacity - i * 0.03,
          animationDelay: `${i * 0.06}s`, // each circle starts a bit later
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%) scale(1)",
        }}
      />,
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2 }}
      className="pointer-events-none absolute inset-0 select-none mask-[linear-gradient(to_bottom,white,transparent)]"
    >
      {circles}
    </motion.div>
  );
}
