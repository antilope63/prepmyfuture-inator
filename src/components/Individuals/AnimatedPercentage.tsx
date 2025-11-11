"use client";

import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";

interface AnimatedPercentageProps {
  end: number;
  duration?: number;
  className?: string;
}

// Fonction d'accélération (ease-out)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function AnimatedPercentage({
  end,
  duration = 1000,
  className = "",
}: AnimatedPercentageProps) {
  const [count, setCount] = useState(0);
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  useEffect(() => {
    if (inView) {
      let startTime: number;
      let animationFrame: number;

      const animate = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = timestamp - startTime;
        const percentage = Math.min(progress / duration, 1);

        // Appliquer la fonction d'accélération
        const easedProgress = easeOut(percentage);

        setCount(Math.floor(end * easedProgress));

        if (progress < duration) {
          animationFrame = requestAnimationFrame(animate);
        }
      };

      animationFrame = requestAnimationFrame(animate);

      return () => {
        if (animationFrame) {
          cancelAnimationFrame(animationFrame);
        }
      };
    }
  }, [end, duration, inView]);

  return (
    <span ref={ref} className={className}>
      {count}%
    </span>
  );
}
