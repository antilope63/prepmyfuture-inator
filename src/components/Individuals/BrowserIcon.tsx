import React from "react";
import Image from "next/image";

interface BrowserIconProps {
  browser: "Arc" | "Brave" | "Firefox" | "Chrome" | "Opera" | "Safari";
}

const BrowserIcon = ({ browser }: BrowserIconProps) => {
  return (
    <div className="flex flex-col items-center justify-center">
      <Image
        src={`/Browser/${browser}.png`}
        alt={`${browser} icon`}
        width={60}
        height={60}
      />
      <p>{browser}</p>
    </div>
  );
};

export default BrowserIcon;
