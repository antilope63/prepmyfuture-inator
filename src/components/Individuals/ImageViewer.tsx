"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { X } from "lucide-react";

interface ImageViewerProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
}

export function ImageViewer({
  src,
  alt,
  width,
  height,
  className = "",
}: ImageViewerProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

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

  const handleImageClick = () => {
    if (isMobile) {
      setIsFullscreen(true);
      // Empêcher le défilement du corps lorsque l'image est en plein écran
      document.body.style.overflow = "hidden";
    }
  };

  const closeFullscreen = () => {
    setIsFullscreen(false);
    // Réactiver le défilement du corps
    document.body.style.overflow = "auto";
  };

  return (
    <>
      <div
        className={`relative ${isMobile ? "cursor-pointer" : ""} ${className}`}
        onClick={handleImageClick}
      >
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className={`w-full h-auto rounded-lg ${
            isMobile ? "tap-highlight-transparent" : ""
          }`}
        />
        {isMobile && (
          <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-10 transition-all duration-200 flex items-center justify-center">
            <span className="text-xs text-white bg-black bg-opacity-50 px-2 py-1 rounded-full absolute bottom-2 right-2">
              Appuyer pour agrandir
            </span>
          </div>
        )}
      </div>

      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center"
          onClick={closeFullscreen}
        >
          <button
            className="absolute top-4 right-4 text-white p-2 rounded-full bg-black bg-opacity-50"
            onClick={closeFullscreen}
          >
            <X className="h-6 w-6" />
          </button>
          <div className="w-full h-full flex items-center justify-center p-4">
            <Image
              src={src}
              alt={alt}
              width={width * 2}
              height={height * 2}
              className="max-w-full max-h-full object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
