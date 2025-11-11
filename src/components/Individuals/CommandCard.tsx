"use client";

import Image from "next/image";
import { colors } from "@/lib/colors";

interface CommandCardProps {
  command?: string;
  OSpath?: string;
  OSname?: string;
}

export function CommandCard({
  command = "CMD + E",
  OSpath = "/OS/Apple.png",
  OSname = "mac",
}: CommandCardProps) {
  return (
    <section className="flex flex-col items-center space-y-8 px-10 py-6 rounded-lg">
      <div className="flex items-center space-x-1">
        <p className="text-2xl font-medium whitespace-nowrap mr-1">Sur</p>
        <Image
          src={OSpath}
          alt={OSname}
          width={24}
          height={24}
          className="inline"
        />
        <p className="text-2xl font-medium whitespace-nowrap">{OSname} :</p>
      </div>
      <div
        className="w-auto mt-3 px-4 py-3 rounded-[15px] flex items-center justify-center"
        style={{ backgroundColor: colors.vertPetant }}
      >
        <p className="text-2xl font-bold text-black whitespace-nowrap">
          {command}
        </p>
      </div>
    </section>
  );
}
