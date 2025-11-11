"use client";

import { Button } from "@/components/ui/button";
import { Download, MessageCircle, Menu, LogIn, User } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { UserAvatar } from "@/components/Individuals/UserAvatar";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { Logo } from "@/components/Individuals/Logo";
import { MAINTENANCE_ENABLED } from "../config/maintenance-flag";
import { MaintenanceBadge } from "@/components/Maintenance/MaintenanceBadge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  // Gestion de l'affichage du titre en fonction du scroll
  const [showTitle, setShowTitle] = useState(false);
  const pathname = usePathname();

  const routeTitles: { [key: string]: string } = {
    "/": "Projet Voltaire-inator",
    "/download": "Téléchargement et installation",
    "/contact": "Contact",
    "/login": "Connexion",
    "/register": "Inscription",
    "/profil": "Profil",
  };

  const currentTitle = routeTitles[pathname] || "";

  // Nouvel état pour la classe d'animation du titre
  const [animClass, setAnimClass] = useState("opacity-0 translate-y-8");
  // État pour l'animation de la hauteur de la navbar
  const [navbarHeightClass, setNavbarHeightClass] = useState("h-16");
  // État pour contrôler la visibilité du titre (pour l'animation de disparition)
  const [titleVisible, setTitleVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowTitle(window.scrollY > 200);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // Récupérer l'email du localStorage au chargement
    const email = localStorage.getItem("userEmail");
    setUserEmail(email);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (showTitle) {
      // Lorsque la navbar doit afficher le titre, il apparaît en venant d'en dessous
      setAnimClass("opacity-100 translate-y-0");
      setNavbarHeightClass("h-[64px] md:h-16");
      setTitleVisible(true);
    } else {
      // Lorsque la navbar doit se vider, le titre disparaît en remontant
      // et la navbar se réduit simultanément
      setAnimClass("opacity-0 translate-y-[-20px]");
      setNavbarHeightClass("h-16 transition-all duration-300 ease-in-out");

      // Garder le titre visible pendant l'animation, puis le cacher
      const timer = setTimeout(() => {
        setTitleVisible(false);
      }, 300); // Correspond à la durée de l'animation

      return () => clearTimeout(timer);
    }
  }, [showTitle]);

  const handleDownloadClick = () => {
    if (MAINTENANCE_ENABLED) return;
    router.push("/download");
  };

  const handleSignOut = () => {
    localStorage.removeItem("userEmail");
    localStorage.removeItem("authToken");
    localStorage.removeItem("userPhone");
    localStorage.removeItem("username");
    localStorage.removeItem("extension_id");
    localStorage.removeItem("abonnement");
    localStorage.removeItem("stripe_customer_id");
    localStorage.removeItem("stripeCustomerId");

    // Supprimer le cookie
    document.cookie =
      "authToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";

    setUserEmail(null);
    toast.success("Déconnexion réussie");
    router.push("/");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogoClick = () => {
    router.push("/");
  };

  const navigateTo = (path: string) => {
    if (MAINTENANCE_ENABLED && (path === "/contact" || path === "/login")) {
      return;
    }
    router.push(path);
  };

  if (isLoading) {
    return (
      <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b">
        <nav className="w-full px-4">
          <div className="flex h-16 items-center justify-between mx-auto">
            <Skeleton className="h-8 w-48" /> {/* Pour le logo et le nom */}
            <div className="flex items-center gap-4">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </div>
        </nav>
      </header>
    );
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b">
      <nav className="w-full px-4">
        <div
          className={`flex ${navbarHeightClass} items-center justify-between mx-auto transition-all duration-300 ease-in-out`}
        >
          <div className="flex items-start">
            {/* Logo et nom */}
            <div
              className="flex items-center cursor-pointer"
              onClick={handleLogoClick}
            >
              <Logo mode="button" scale={0.4} borderRadius={8} />
              <span className="ml-3 text-base font-semibold">
                ProjetVoltaire-inator
              </span>
            </div>
            {MAINTENANCE_ENABLED ? (
              <div className="ml-2 -mt-1">
                <MaintenanceBadge />
              </div>
            ) : (
              <p className="ml-2 mt-1 text-xs text-gray-500">v2.0</p>
            )}
          </div>

          {/* Actions pour écrans moyens et grands */}
          <div className="hidden md:flex items-center gap-4">
            {MAINTENANCE_ENABLED ? (
              <span className="text-gray-400 flex items-center gap-2 text-sm cursor-not-allowed select-none">
                <MessageCircle className="h-4 w-4" />
                <span>Contact</span>
              </span>
            ) : (
              <Link
                href="/contact"
                className="text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-2 text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Contact</span>
              </Link>
            )}
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 text-sm"
              onClick={handleDownloadClick}
              disabled={MAINTENANCE_ENABLED}
            >
              <Download className="h-4 w-4" />
              <span>
                {MAINTENANCE_ENABLED ? "Indisponible" : "Télécharger"}
              </span>
            </Button>
            {userEmail ? (
              <UserAvatar email={userEmail} onSignOut={handleSignOut} />
            ) : MAINTENANCE_ENABLED ? (
              <Button
                size="sm"
                className="text-sm flex items-center gap-2"
                disabled
              >
                <span>Se connecter</span>
              </Button>
            ) : (
              <Link href="/login">
                <Button size="sm" className="text-sm flex items-center gap-2">
                  <span>Se connecter</span>
                </Button>
              </Link>
            )}
          </div>

          {/* Menu hamburger pour petits écrans */}
          <div className="md:hidden flex items-center gap-2">
            {userEmail && (
              <div className="mr-2">
                <UserAvatar email={userEmail} onSignOut={handleSignOut} />
              </div>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="h-9 w-9 p-0">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={() => navigateTo("/contact")}
                  className={MAINTENANCE_ENABLED ? "opacity-60" : ""}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Contact
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleDownloadClick}
                  className={MAINTENANCE_ENABLED ? "opacity-60" : ""}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Télécharger
                </DropdownMenuItem>
                {!userEmail && (
                  <DropdownMenuItem
                    onClick={() => navigateTo("/login")}
                    className={MAINTENANCE_ENABLED ? "opacity-60" : ""}
                  >
                    <User className="h-4 w-4 mr-2" />
                    Se connecter
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Titre de la page - maintenant en dehors du conteneur flex principal */}
        {(showTitle || titleVisible) && (
          <div className="md:hidden flex justify-center items-center pb-2 -mt-1 overflow-hidden h-8">
            <div
              className={`transition-all duration-300 ease-out z-[60] ${animClass}`}
            >
              <h2
                className="text-lg md:text-xl font-semibold cursor-pointer text-center"
                onClick={scrollToTop}
              >
                {currentTitle}
              </h2>
            </div>
          </div>
        )}
      </nav>

      {/* Titre pour les écrans moyens et grands */}
      {(showTitle || titleVisible) && (
        <div
          className={`absolute left-1/2 transform -translate-x-1/2 transition-all duration-300 ease-out z-[60] ${animClass} top-1/3 hidden md:block`}
        >
          <h2
            className="text-xl font-semibold cursor-pointer text-center"
            onClick={scrollToTop}
          >
            {currentTitle}
          </h2>
        </div>
      )}
    </header>
  );
}
