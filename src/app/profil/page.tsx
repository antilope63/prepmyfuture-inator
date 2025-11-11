"use client";

import { useEffect, useState } from "react";
import { AccountSection } from "@/components/Profil/AccountSection";
import { ExtensionSection } from "@/components/Profil/ExtensionSection";
import { SubscriptionSection } from "@/components/Profil/SubscriptionSection";
import { Loader2 } from "lucide-react";
import { EditProvider } from "@/context/EditContext";
import { DelicateSection } from "@/components/Profil/DelicateSection";

interface UserData {
  id: number;
  username: string;
  email: string;
  phone: string | null;
  extension_id: string | null;
  abonnement?: {
    type_contrat: string;
    date_debut: string;
    date_expiration: string;
    reccurence: string;
  };
}

export default function ProfilePage() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userEmail = localStorage.getItem("userEmail");
        const response = await fetch(
          `/api/users?email=${encodeURIComponent(userEmail!)}`
        );

        if (!response.ok) {
          throw new Error("Erreur lors de la récupération des données");
        }

        const data = await response.json();
        if (data && data[0]) {
          // Récupérer l'abonnement depuis l'API
          const abonnementResponse = await fetch(
            `/api/abonnements?user_id=${data[0].id}`
          );

          if (abonnementResponse.ok) {
            const abonnementData = await abonnementResponse.json();
            localStorage.setItem("abonnement", JSON.stringify(abonnementData));
            data[0].abonnement = abonnementData;
          } else {
            data[0].abonnement = null;
            localStorage.removeItem("abonnement");
          }

          setUserData(data[0]);
        }
      } catch (error) {
        console.error("Erreur:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleUserDataUpdate = (newData: Partial<UserData>) => {
    if (userData) {
      setUserData({ ...userData, ...newData });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin text-vert-petant" />
          <span className="text-gray-600">Chargement...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <EditProvider>
        <div className="max-w-2xl mx-auto mt-12 px-4 py-12">
          <h1 className="text-3xl font-bold mb-8">Mon Profil</h1>

          <div className="space-y-12">
            <AccountSection
              userData={userData}
              onUserDataUpdate={handleUserDataUpdate}
            />

            <ExtensionSection
              userData={userData}
              onUserDataUpdate={handleUserDataUpdate}
            />

            <SubscriptionSection
              userData={userData}
              onUserDataUpdate={handleUserDataUpdate}
            />

            <DelicateSection
              userData={userData}
              onUserDataUpdate={handleUserDataUpdate}
            />
          </div>
        </div>
      </EditProvider>
    </div>
  );
}
