"use client";

import React, { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface BrowserTabsProps {
  browsers: {
    name: string;
    logo?: string;
    content: React.ReactNode;
    width?: number;
    height?: number;
    tabClassname?: string;
  }[];
  justifyBetween?: boolean;
  onTabChange?: (index: number) => void;
}

export function BrowserTabs({
  browsers,
  justifyBetween = false,
  onTabChange,
}: BrowserTabsProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [direction, setDirection] = useState(0);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  const handleTabChange = (index: number) => {
    setDirection(index > activeTab ? 1 : -1);
    setActiveTab(index);
    if (onTabChange) {
      onTabChange(index);
    }

    // Faire défiler le conteneur pour que l'onglet actif soit visible sur mobile
    if (isMobile && tabsRef.current[index] && tabsContainerRef.current) {
      const tab = tabsRef.current[index];
      const container = tabsContainerRef.current;
      const tabLeft = tab.offsetLeft;
      const tabWidth = tab.offsetWidth;
      const containerWidth = container.offsetWidth;

      // Calculer la position de défilement pour centrer l'onglet
      const scrollPosition = tabLeft - containerWidth / 2 + tabWidth / 2;

      container.scrollTo({
        left: Math.max(0, scrollPosition),
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    const currentTab = tabsRef.current[activeTab];
    if (currentTab) {
      const { offsetLeft, offsetWidth } = currentTab;
      setIndicatorStyle({
        left: offsetLeft,
        width: offsetWidth,
      });
    }
  }, [activeTab]);

  useEffect(() => {
    // Vérifier si l'appareil est un mobile
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    // Vérifier au chargement
    checkIfMobile();

    // Vérifier à chaque redimensionnement
    window.addEventListener("resize", checkIfMobile);

    // Nettoyer l'écouteur d'événement
    return () => window.removeEventListener("resize", checkIfMobile);
  }, []);

  return (
    <section className="w-full">
      <div
        ref={tabsContainerRef}
        className={cn(
          "flex mb-6 relative overflow-x-auto scrollbar-hide pb-2",
          justifyBetween ? "justify-between" : "gap-2 sm:gap-4"
        )}
      >
        {/* Barre de soulignement animée */}
        <div
          className="absolute bottom-0 h-0.5 bg-vert-petant transition-all duration-300 ease-in-out"
          style={{
            left: indicatorStyle.left,
            width: indicatorStyle.width,
          }}
        />
        {browsers.map((browser, index) => (
          <button
            key={browser.name}
            ref={(el) => {
              tabsRef.current[index] = el;
            }}
            onClick={() => handleTabChange(index)}
            className={cn(
              "px-3 sm:px-4 py-2 text-xs sm:text-sm transition-colors flex items-center font-bold whitespace-nowrap",
              browser.tabClassname,
              activeTab === index
                ? "text-black"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            {browser.logo && (
              <Image
                src={browser.logo}
                alt={`${browser.name} logo`}
                width={browser.width || 16}
                height={browser.height || 16}
                className="h-4 w-4 mr-2"
              />
            )}
            {browser.name}
          </button>
        ))}
      </div>
      <div className="relative">
        <div
          key={activeTab}
          className={cn(
            "animate-in duration-300 ease-in-out",
            direction > 0 ? "slide-in-from-right-5" : "slide-in-from-left-5"
          )}
        >
          {browsers[activeTab].content}
        </div>
      </div>
    </section>
  );
}
