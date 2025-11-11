"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { colors } from "@/lib/colors";

interface ElementHighlightProps {
  content: string | number | React.ReactNode;
  duration?: number;
  delay?: number;
  className?: string;
  size?: "small" | "medium" | "large";
}

export function ElementHighlight({
  content,
  delay = 0.1,
  duration = 0.3,
  className = "text-6xl",
  size = "large",
}: ElementHighlightProps) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          } else {
            setIsVisible(false);
            setKey((prev) => prev + 1);
          }
        });
      },
      {
        threshold: 1,
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, []);

  if (size === "large") {
    return (
      <section className="relative px-[5px] w-min" ref={ref}>
        <motion.div
          className="absolute -bottom-[10px] h-14 w-full z-0"
          style={{ backgroundColor: colors.vertNeutre }}
          initial={{ width: 0 }}
          animate={{ width: isVisible ? "100%" : 0 }}
          transition={{ duration: duration, delay: delay }}
        ></motion.div>
        <div className="relative z-10">
          <p className={`font-bold mx-[3%] ${className}`}>{content}</p>
        </div>
      </section>
    );
  }
  if (size === "medium") {
    return (
      <section
        className="relative px-[5px] flex items-center justify-center w-min"
        ref={ref}
      >
        <motion.div
          className="absolute bottom-0 h-6 w-full z-0"
          style={{ backgroundColor: colors.vertNeutre }}
          initial={{ width: 0 }}
          animate={{ width: isVisible ? "100%" : 0 }}
          transition={{ duration: duration, delay: delay }}
        ></motion.div>
        <div className="relative z-10">
          <p className={`font-bold mx-[1%] ${className}`}>{content}</p>
        </div>
      </section>
    );
  }
  if (size === "small") {
    return (
      <section className="relative w-min mx-1" ref={ref}>
        <motion.div
          className="absolute bottom-0 h-full w-full z-0"
          style={{ backgroundColor: colors.vertNeutre }}
          initial={{ width: 0 }}
          animate={{ width: isVisible ? "100%" : 0 }}
          transition={{ duration: duration, delay: delay }}
        ></motion.div>
        <div className="relative z-10">
          <p
            className={`mx-[2px] inline-block ${className}`}
            style={{ whiteSpace: "nowrap" }}
          >
            {content}
          </p>
        </div>
      </section>
    );
  }
}
