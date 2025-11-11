"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { axiosInstance } from "@/lib/axios";

interface UserAvatarProps {
  email: string;
  onSignOut?: () => void;
  enableDropdown?: boolean;
}

interface User {
  id: number;
  username: string;
  email: string;
  phone: string | null;
  extension_id: string | null;
  stripe_customer_id: string | null;
  abonnement?: {
    type_contrat: string;
    date_debut: string;
    date_expiration: string;
    reccurence: string;
  };
}

export function UserAvatar({
  email,
  onSignOut = () => {},
  enableDropdown = true,
}: UserAvatarProps) {
  const router = useRouter();
  const { setUser, user } = useAuth();
  const [initial, setInitial] = useState<string>("");

  // Effet pour mettre à jour l'initiale quand le user change
  useEffect(() => {
    const updateInitial = () => {
      // D'abord essayer d'utiliser le user du contexte
      if (user?.username) {
        setInitial(user.username.charAt(0).toUpperCase());
        return;
      }

      // Sinon, essayer de récupérer depuis le localStorage
      const username = localStorage.getItem("username");
      if (username && username !== "null") {
        setInitial(username.charAt(0).toUpperCase());
      }
    };

    updateInitial();
  }, [user]);

  // Effet pour charger les données utilisateur si nécessaire
  useEffect(() => {
    const checkAndFetchUserData = async () => {
      const userEmail = localStorage.getItem("userEmail");
      if (!userEmail) return;

      // Vérifie si toutes les informations nécessaires sont présentes
      const username = localStorage.getItem("username");
      const userPhone = localStorage.getItem("userPhone");
      const abonnement = localStorage.getItem("abonnement");

      // Si une des informations est manquante, on fait la requête
      if (!username || !userPhone || !abonnement || username === "null") {
        try {
          // Première requête pour les informations utilisateur
          const response = await axiosInstance.get(
            `/users?email=${encodeURIComponent(userEmail)}`,
            {
              headers: {
                Authorization: `Bearer ${localStorage.getItem("authToken")}`,
              },
            }
          );

          const userData = response.data;

          // Met à jour le localStorage avec les nouvelles données
          if (userData && userData.length > 0) {
            const user = userData[0];
            localStorage.setItem("username", user.username || "");
            localStorage.setItem("userPhone", user.phone || "null");
            localStorage.setItem("extension_id", user.extension_id || "null");
            localStorage.setItem(
              "stripe_customer_id",
              user.stripe_customer_id || ""
            );

            const updatedUser: User = {
              id: user.id,
              email: userEmail,
              username: user.username || "",
              phone: user.phone || null,
              extension_id: user.extension_id || null,
              stripe_customer_id: user.stripe_customer_id || "",
            };
            setUser(updatedUser);
            setInitial(user.username.charAt(0).toUpperCase());

            // La deuxième requête sera automatiquement throttled si nécessaire
            const abonnementResponse = await axiosInstance.get(
              `/abonnements?user_id=${user.id}`,
              {
                headers: {
                  Authorization: `Bearer ${localStorage.getItem("authToken")}`,
                },
              }
            );

            const abonnementData = abonnementResponse.data;
            if (abonnementData) {
              localStorage.setItem(
                "abonnement",
                JSON.stringify(abonnementData)
              );

              const userWithAbonnement: User = {
                ...updatedUser,
                abonnement: abonnementData,
              };
              setUser(userWithAbonnement);
            }
          }
        } catch (error) {
          console.error("Erreur lors de la récupération des données:", error);
          toast.error("Impossible de récupérer vos informations");
        }
      } else if (!user) {
        // Si toutes les informations sont dans le localStorage mais pas dans le contexte
        const storedUser: User = {
          id: 0,
          email: userEmail,
          username: username,
          phone: userPhone === "null" ? null : userPhone,
          extension_id:
            localStorage.getItem("extension_id") === "null"
              ? null
              : localStorage.getItem("extension_id"),
          stripe_customer_id:
            localStorage.getItem("stripe_customer_id") || null,
          abonnement: abonnement ? JSON.parse(abonnement) : undefined,
        };
        setUser(storedUser);
        setInitial(username.charAt(0).toUpperCase());
      }
    };

    checkAndFetchUserData();
  }, [setUser, user]);

  const handleProfileClick = async () => {
    router.push("/profil");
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

    setUser(null);
    setInitial("");
    window.location.href = "/";
    toast.success("Déconnexion réussie");
  };

  return (
    <>
      {enableDropdown ? (
        <DropdownMenu>
          <DropdownMenuTrigger className="outline-none">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {initial}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={handleProfileClick}
            >
              <User className="mr-2 h-4 w-4" />
              Profil
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={handleSignOut}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Déconnexion
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-primary text-primary-foreground">
            {initial}
          </AvatarFallback>
        </Avatar>
      )}
    </>
  );
}
