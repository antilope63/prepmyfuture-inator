"use client";

import { useState } from "react";
import Tag from "@/components/Individuals/Tag";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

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

interface SubscriptionSectionProps {
  userData: UserData | null;
  onUserDataUpdate: (newData: Partial<UserData>) => void;
}

export function SubscriptionSection({
  userData,
  onUserDataUpdate,
}: SubscriptionSectionProps) {
  const [isLoading, setIsLoading] = useState(false);

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "d MMMM yyyy", { locale: fr });
  };

  const getSubscriptionStatus = () => {
    if (!userData?.abonnement) return "free";
    return userData.abonnement.type_contrat;
  };

  const subscriptionStatus = getSubscriptionStatus();
  const isSubscribed = subscriptionStatus !== "free";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-2">
        <h2 className="text-xl font-semibold">Abonnement</h2>
        {subscriptionStatus === "pro" && <Tag text="Pro" size="small" />}
      </div>

      <div className="space-y-4 p-6 bg-gray-50 rounded-lg">
        <div className="space-y-4">
          <div>
            <p className="font-medium mb-2">Type d'abonnement</p>
            {subscriptionStatus === "pro" ? (
              <Tag text="Pro" />
            ) : (
              <p className="text-gray-600">Gratuit</p>
            )}
          </div>

          {isSubscribed && userData?.abonnement && (
            <>
              <div>
                <p className="font-medium mb-2">Date d'expiration</p>
                <p className="text-gray-600">
                  {formatDate(userData.abonnement.date_expiration)}
                </p>
              </div>

              <div>
                <p className="font-medium mb-2">Récurrence</p>
                <p className="text-gray-600">
                  {userData.abonnement.reccurence === "mensuel"
                    ? "Mensuel"
                    : userData.abonnement.reccurence === "quadrimensuel"
                    ? "Quadrimestriel"
                    : "Annuel"}
                </p>
              </div>
            </>
          )}
        </div>

        {!isSubscribed && (
          <div className="pt-8 space-y-4">
            <p className="text-sm text-gray-600 text-center">
              Passez à la version Pro pour accéder à toutes les fonctionnalités
              premium
            </p>
            <Link href="/" className="block">
              <Button
                variant="outline"
                className="w-full group hover:bg-vert-petant hover:text-black transition-all"
              >
                Découvrir nos offres
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </motion.div>
  );
}
