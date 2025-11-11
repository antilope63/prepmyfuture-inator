"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Download } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface PaymentNotificationProps {
  status: "success" | "cancel" | null;
  onClose: () => void;
  onScrollToGuide?: () => void;
}

export function PaymentNotification({
  status,
  onClose,
  onScrollToGuide,
}: PaymentNotificationProps) {
  const [open, setOpen] = useState(false);
  const [isUpdatingUserData, setIsUpdatingUserData] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (status) {
      setOpen(true);

      // Si le paiement est réussi, mettre à jour les données utilisateur
      if (status === "success") {
        updateUserData();
      } else if (status === "cancel") {
        toast.error("Paiement annulé");
      }
    }
  }, [status]);

  const updateUserData = async () => {
    setIsUpdatingUserData(true);
    toast.loading("Mise à jour de vos informations...");

    try {
      // Récupérer les données utilisateur mises à jour
      const userEmail = localStorage.getItem("userEmail");

      if (!userEmail) {
        throw new Error("Email utilisateur non trouvé");
      }

      // Récupérer les données utilisateur mises à jour en utilisant l'API existante
      const response = await fetch(
        `/api/users?email=${encodeURIComponent(userEmail)}`
      );

      if (!response.ok) {
        throw new Error(
          "Erreur lors de la récupération des données utilisateur"
        );
      }

      const userData = await response.json();

      if (Array.isArray(userData) && userData.length > 0) {
        const user = userData[0];

        // Mettre à jour les données dans le localStorage
        if (user.abonnement) {
          localStorage.setItem("abonnement", JSON.stringify(user.abonnement));
        }

        if (user.stripe_customer_id) {
          localStorage.setItem("stripe_customer_id", user.stripe_customer_id);
          // Garder temporairement la compatibilité avec l'ancien format
          localStorage.setItem("stripeCustomerId", user.stripe_customer_id);
        }
      }

      toast.dismiss();
      toast.success(
        "Paiement réussi ! Votre abonnement premium est maintenant actif."
      );
    } catch (error) {
      console.error(
        "Erreur lors de la mise à jour des données utilisateur:",
        error
      );
      toast.dismiss();
      toast.error(
        "Une erreur est survenue lors de la mise à jour de vos informations"
      );
    } finally {
      setIsUpdatingUserData(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    onClose();
  };

  const handleGoToDownload = () => {
    setOpen(false);
    onClose();
    router.push("/download");
  };

  const handleScrollToGuide = () => {
    setOpen(false);
    onClose();
    if (onScrollToGuide) {
      onScrollToGuide();
    }
  };

  if (!status) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4">
            {status === "success" ? (
              <CheckCircle className="w-16 h-16 text-vert-petant" />
            ) : (
              <XCircle className="w-16 h-16 text-red-500" />
            )}
          </div>
          <DialogTitle className="text-center text-xl">
            {status === "success" ? "Paiement réussi !" : "Paiement annulé"}
          </DialogTitle>
          <DialogDescription className="text-center">
            {status === "success" ? (
              <span className="block">
                <span className="block mb-4">
                  Merci pour votre confiance ! Votre abonnement premium est
                  maintenant actif.
                </span>
                <span className="block font-bold">
                  Pour profiter pleinement de votre abonnement, vous devez
                  autoriser l&apos;ID de votre extension si ce n&apos;est pas
                  déjà fait.
                </span>
              </span>
            ) : (
              "Le paiement a été annulé. Si vous avez des questions, n'hésitez pas à nous contacter."
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:justify-center">
          {status === "success" ? (
            <>
              <Button
                onClick={handleScrollToGuide}
                className="w-full sm:w-auto"
                disabled={isUpdatingUserData}
              >
                <Download className="mr-2 h-4 w-4" />
                Guide d'installation
              </Button>
              <Button
                onClick={handleClose}
                variant="outline"
                className="w-full sm:w-auto"
                disabled={isUpdatingUserData}
              >
                Fermer
              </Button>
            </>
          ) : (
            <Button onClick={handleClose} className="w-full sm:w-auto">
              Retour
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
