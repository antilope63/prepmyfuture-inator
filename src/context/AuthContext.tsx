"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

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

interface AuthContextType {
  user: User | null;
  loading: boolean;
  checkAuth: () => Promise<boolean>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    const username = localStorage.getItem("username");
    const phone = localStorage.getItem("userPhone");
    const extension_id = localStorage.getItem("extension_id");
    const stripe_customer_id = localStorage.getItem("stripe_customer_id");
    const abonnement = localStorage.getItem("abonnement");

    async function ensureProfile() {
      if (!email || !username) return;

      try {
        const existingProfile = await fetch(
          `/api/profiles?email=${encodeURIComponent(email)}`
        ).then((res) => res.json());

        if (existingProfile?.id) {
          localStorage.setItem("profile_id", existingProfile.id);
          return existingProfile.id;
        }

        const createdProfile = await fetch("/api/profiles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            display_name: username,
            stripe_customer_id: stripe_customer_id || undefined,
            default_plan: "lite",
          }),
        }).then((res) => res.json());

        if (createdProfile?.id) {
          localStorage.setItem("profile_id", createdProfile.id);
          return createdProfile.id;
        }
      } catch (error) {
        console.warn("Impossible de synchroniser le profil Supabase:", error);
      }
      return null;
    }

    if (email && username) {
      ensureProfile();
      const userData: User = {
        id: 0, // L'ID sera mis à jour lors de la prochaine requête API
        email,
        username,
        phone: phone === "null" ? null : phone,
        extension_id: extension_id === "null" ? null : extension_id,
        stripe_customer_id: stripe_customer_id || null,
        abonnement: abonnement ? JSON.parse(abonnement) : undefined,
      };
      setUser(userData);
    }
    setLoading(false);
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem("authToken");
    const email = localStorage.getItem("userEmail");
    const username = localStorage.getItem("username");
    if (!token || !email || !username) {
      setUser(null);
      return false;
    }

    const phone = localStorage.getItem("userPhone");
    const extension_id = localStorage.getItem("extension_id");
    const stripe_customer_id = localStorage.getItem("stripe_customer_id");
    const abonnement = localStorage.getItem("abonnement");

    if (!localStorage.getItem("profile_id")) {
      try {
        const profile = await fetch(
          `/api/profiles?email=${encodeURIComponent(email)}`
        ).then((res) => res.json());
        if (profile?.id) {
          localStorage.setItem("profile_id", profile.id);
        }
      } catch (error) {
        console.warn("Impossible de vérifier le profil Supabase:", error);
      }
    }

    const userData: User = {
      id: 0, // L'ID sera mis à jour lors de la prochaine requête API
      email,
      username,
      phone: phone === "null" ? null : phone,
      extension_id: extension_id === "null" ? null : extension_id,
      stripe_customer_id: stripe_customer_id || null,
      abonnement: abonnement ? JSON.parse(abonnement) : undefined,
    };
    setUser(userData);
    return true;
  };

  return (
    <AuthContext.Provider value={{ user, loading, checkAuth, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
