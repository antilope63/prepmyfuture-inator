"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Wrench } from "lucide-react";

interface LogoProps {
  mode: "button" | "logo" | "wrench";
  scale?: number;
  className?: string;
  borderRadius?: number;
}

export function Logo({
  mode,
  scale = 1,
  className,
  borderRadius = 5,
}: LogoProps) {
  const [isPressed, setIsPressed] = useState(false);

  // Dimensions de base
  const baseWidth = 92;
  const baseHeight = mode === "button" ? 73 : 92;

  // Calcul des dimensions basées sur le scale
  const width = baseWidth * scale;
  const height = baseHeight * scale;
  const buttonHeight = 60 * scale;
  const bottomLayerHeight = 35 * scale;
  const borderWidth = Math.max(2, 5 * scale);
  const pressDistance = 13 * scale;

  if (mode === "logo") {
    return (
      <div
        style={{ width, height }}
        className={cn("relative select-none", className)}
      >
        <Image
          src="/Logo/CommandLogo.svg"
          alt="Logo"
          fill
          className="object-contain select-none"
          priority
        />
      </div>
    );
  }

  if (mode === "wrench") {
    return (
      <section
        className={cn("relative select-none", className)}
        style={{
          width,
          height,
        }}
      >
        {/* Bottom layer */}
        <div
          className="absolute bg-white border-black rounded-lg"
          style={{
            top: buttonHeight - bottomLayerHeight / 2,
            borderWidth,
            width,
            height: bottomLayerHeight,
            zIndex: 0,
            borderRadius: `${borderRadius * scale}px`,
          }}
        />

        {/* Button layer */}
        <div
          className="absolute bg-white border-black rounded-lg flex justify-center items-center transition-all duration-100"
          style={{
            top: isPressed ? pressDistance : 0,
            borderWidth,
            width,
            height: buttonHeight,
            zIndex: 1,
            borderRadius: `${borderRadius * scale}px`,
          }}
          onMouseDown={() => setIsPressed(true)}
          onMouseUp={() => setIsPressed(false)}
          onMouseLeave={() => setIsPressed(false)}
          onTouchStart={() => setIsPressed(true)}
          onTouchEnd={() => setIsPressed(false)}
        >
          <div
            style={{ width: 35 * scale, height: 35 * scale }}
            className="relative select-none"
          >
            <Wrench className="h-7 w-7 text-vert-petant" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={cn("relative select-none", className)}
      style={{
        width,
        height,
      }}
    >
      {/* Bottom layer */}
      <div
        className="absolute bg-white border-black rounded-lg"
        style={{
          top: buttonHeight - bottomLayerHeight / 2,
          borderWidth,
          width,
          height: bottomLayerHeight,
          zIndex: 0,
          borderRadius: `${borderRadius * scale}px`,
        }}
      />

      {/* Button layer */}
      <div
        className="absolute bg-white border-black rounded-lg flex justify-center items-center transition-all duration-100"
        style={{
          top: isPressed ? pressDistance : 0,
          borderWidth,
          width,
          height: buttonHeight,
          zIndex: 1,
          borderRadius: `${borderRadius * scale}px`,
        }}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        onMouseLeave={() => setIsPressed(false)}
        onTouchStart={() => setIsPressed(true)}
        onTouchEnd={() => setIsPressed(false)}
      >
        <div
          style={{ width: 35 * scale, height: 35 * scale }}
          className="relative select-none"
        >
          <Image
            src="/Logo/CommandLogo.svg"
            alt="Logo"
            fill
            className="object-contain select-none"
            priority
          />
        </div>
      </div>
    </section>
  );
}
