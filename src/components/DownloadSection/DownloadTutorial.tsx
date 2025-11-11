"use client";

import React, { useEffect, useState, useRef } from "react";
import { StepSection } from "@/components/Individuals/StepSection";
import { UserAvatar } from "@/components/Individuals/UserAvatar";
import { XCircle, DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner"; // Importation du sonneur

const DownloadTutorial: React.FC = () => {
  const [email, setEmail] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isFileRequested, setIsFileRequested] = useState(false);
  const [focusTimeoutActive, setFocusTimeoutActive] = useState(false);
  const fileCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const cancelCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const downloadStartTimeRef = useRef<number>(0);
  const toastIdRef = useRef<string | number | null>(null);
  const wasBlurredRef = useRef<boolean>(false);

  useEffect(() => {
    const storedEmail = localStorage.getItem("userEmail");
    const storedUsername = localStorage.getItem("username");
    setEmail(storedEmail);
    setUsername(storedUsername);

    // Nettoyer les intervalles au démontage
    return () => {
      if (fileCheckIntervalRef.current) {
        clearInterval(fileCheckIntervalRef.current);
      }
      if (cancelCheckTimeoutRef.current) {
        clearTimeout(cancelCheckTimeoutRef.current);
      }
    };
  }, []);

  // Définir la configuration de téléchargement
  const downloadConfig = {
    url: "/extensions/ProjetVoltaire_inator_Front_V2.0.zip", // Chemin vers le fichier à télécharger
    fileName: "ProjetVoltaire_inator_Front_V2.0.zip", // Nom du fichier à télécharger
  };

  // Fonction de notification par mail désactivée temporairement
  /*
  const sendDownloadNotificationEmail = async () => {
    try {
      await fetch("/api/send-download-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          username: username,
        }),
      });
      return true;
    } catch (error) {
      console.error("Erreur lors de l'envoi de la notification:", error);
      return false;
    }
  };
  */

  const handleDownload = async () => {
    // La logique de téléchargement est commentée pour l'instant pour merge sur main
    // /*
    try {
      // Vérifier si l'utilisateur est connecté
      if (!email) {
        toast.error("Connexion requise", {
          description:
            "Vous devez être connecté pour télécharger l'extension. Veuillez vous connecter ou créer un compte.",
        });
        return;
      }

      // Ne pas laisser l'utilisateur spammer le bouton de téléchargement
      if (isDownloading || isFileRequested) {
        return;
      }

      setIsDownloading(true);
      setIsFileRequested(false);
      setFocusTimeoutActive(false);
      wasBlurredRef.current = false;

      // Nettoyer tout intervalle existant
      if (fileCheckIntervalRef.current) {
        clearInterval(fileCheckIntervalRef.current);
      }
      if (cancelCheckTimeoutRef.current) {
        clearTimeout(cancelCheckTimeoutRef.current);
      }

      // Créer une notification avec mise à jour de statut
      toastIdRef.current = toast.loading("Préparation du téléchargement...");

      // Mise à jour du toast avant de démarrer le téléchargement
      toast.loading("Récupération du fichier...", {
        id: toastIdRef.current,
      });

      const response = await fetch(downloadConfig.url);

      if (!response.ok) {
        throw new Error("Échec du téléchargement");
      }

      // Mise à jour du toast quand le blob est en cours de création
      toast.loading("Préparation du fichier...", {
        id: toastIdRef.current,
      });

      const blob = await response.blob();

      // Vérifier que le blob a bien été récupéré
      if (!blob || blob.size === 0) {
        throw new Error("Échec de récupération du fichier");
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = downloadConfig.fileName;

      // Mettre à jour le toast pour indiquer que l'utilisateur doit confirmer
      toast.loading("En attente de confirmation...", {
        id: toastIdRef.current,
        description:
          "Veuillez confirmer le téléchargement dans votre navigateur",
      });

      // Marquer que le fichier a été demandé
      setIsFileRequested(true);
      downloadStartTimeRef.current = Date.now();

      // Configurer des écouteurs d'événements pour détecter les changements de focus
      const handleBlur = () => {
        console.log("Fenêtre a perdu le focus");
        wasBlurredRef.current = true;
      };

      const handleFocus = () => {
        console.log("Fenêtre a récupéré le focus");
        // Si on regagne le focus et que le téléchargement a été initié depuis plus de 500ms
        // alors c'est probablement que l'utilisateur a interagi avec la boîte de dialogue
        const timeSinceStart = Date.now() - downloadStartTimeRef.current;
        if (
          wasBlurredRef.current &&
          timeSinceStart > 500 &&
          !focusTimeoutActive
        ) {
          setFocusTimeoutActive(true);
          // Attendre un court instant pour s'assurer que l'interaction est terminée
          cancelCheckTimeoutRef.current = setTimeout(() => {
            // Vérifier si le téléchargement a été accepté ou annulé
            // Sur macOS, l'interaction pour annuler est plus rapide que pour confirmer
            // Une interaction rapide (< 2s) peut indiquer une annulation
            const interactionTime = Date.now() - downloadStartTimeRef.current;

            if (interactionTime < 2000) {
              // Probablement annulé
              handleCancelledDownload(url);
            } else {
              // Probablement accepté
              handleSuccessfulDownload(url);
            }
          }, 800);
        }
      };

      window.addEventListener("blur", handleBlur);
      window.addEventListener("focus", handleFocus);

      // Déclencher le téléchargement
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Temps maximum d'attente en secondes
      const maxWaitTime = 30;

      // Configurer un timeout pour une annulation automatique après un certain temps
      cancelCheckTimeoutRef.current = setTimeout(() => {
        // Si après maxWaitTime secondes on n'a pas détecté de téléchargement réussi
        window.removeEventListener("blur", handleBlur);
        window.removeEventListener("focus", handleFocus);

        handleCancelledDownload(url);
      }, maxWaitTime * 1000);
    } catch (error) {
      console.error("Erreur lors du téléchargement du fichier:", error);

      if (toastIdRef.current) {
        toast.error("Erreur lors du téléchargement", {
          id: toastIdRef.current,
          description:
            "Impossible de télécharger l'extension. Veuillez réessayer plus tard.",
        });
      } else {
        toast.error("Erreur lors du téléchargement", {
          description:
            "Impossible de télécharger l'extension. Veuillez réessayer plus tard.",
        });
      }

      // Réinitialiser les états
      setIsDownloading(false);
      setIsFileRequested(false);
    }
    // */
  };

  const handleSuccessfulDownload = (url: string) => {
    // Nettoyer les intervalles
    if (fileCheckIntervalRef.current) {
      clearInterval(fileCheckIntervalRef.current);
      fileCheckIntervalRef.current = null;
    }
    if (cancelCheckTimeoutRef.current) {
      clearTimeout(cancelCheckTimeoutRef.current);
      cancelCheckTimeoutRef.current = null;
    }

    // Libérer l'URL du blob
    window.URL.revokeObjectURL(url);

    // Envoyer l'email de notification
    // sendDownloadNotificationEmail();

    // Mettre à jour le toast
    if (toastIdRef.current) {
      toast.success("Téléchargement réussi", {
        id: toastIdRef.current,
        description:
          "Le téléchargement a démarré. Vérifiez votre dossier de téléchargements.",
      });
    }

    // Réinitialiser les états
    setIsDownloading(false);
    setIsFileRequested(false);
    setFocusTimeoutActive(false);
  };

  const handleCancelledDownload = (url: string) => {
    // Nettoyer les intervalles
    if (fileCheckIntervalRef.current) {
      clearInterval(fileCheckIntervalRef.current);
      fileCheckIntervalRef.current = null;
    }
    if (cancelCheckTimeoutRef.current) {
      clearTimeout(cancelCheckTimeoutRef.current);
      cancelCheckTimeoutRef.current = null;
    }

    // Libérer l'URL du blob
    window.URL.revokeObjectURL(url);

    // Mettre à jour le toast
    if (toastIdRef.current) {
      toast.error("Téléchargement annulé", {
        id: toastIdRef.current,
        description: "Le téléchargement a été annulé. Veuillez réessayer.",
      });
    }

    // Réinitialiser les états
    setIsDownloading(false);
    setIsFileRequested(false);
    setFocusTimeoutActive(false);
  };

  return (
    <section className="py-8 sm:py-12 w-full">
      <h2 className="text-3xl md:text-4xl font-bold w-full mb-4 sm:mb-8 text-start sm:text-left">
        Comment télécharger l'extension ?
      </h2>
      <StepSection showLastBar={false}>
        <div className="pl-1">
          <h3 className="text-xl sm:text-2xl font-bold">Connexion</h3>
          <p className="text-base sm:text-lg">
            Tu dois être connecté à ton compte ProjetVoltaire-inator via le
            bouton de connexion en haut à droite
          </p>
          <p className="text-base sm:text-lg">
            Si tu n'as pas de compte, inscris toi via le bouton en haut à droite
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-4">
            {email ? (
              <div className="flex flex-col sm:flex-row items-start sm:items-center mt-4 sm:mt-6 w-full">
                <p className="mr-0 sm:mr-4 mb-2 sm:mb-0">
                  Vous êtes connecté en tant que :
                </p>
                <div className="bg-white rounded-md px-3 sm:px-5 py-2 inline-flex items-center">
                  <UserAvatar
                    email={email}
                    enableDropdown={false}
                    onSignOut={() => {}}
                  />
                  <span className="ml-2">{username}</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-red-500">
                <XCircle className="h-4 w-4" />
                <span>Non connecté</span>
              </div>
            )}
          </div>
        </div>
        <div className="pl-1">
          <h3 className="text-xl sm:text-2xl font-bold">Téléchargement</h3>
          <p className="text-base sm:text-lg">
            Une fois connecté, clique sur le bouton en dessous pour télécharger
            l'extension ProjetVoltaire-inator
          </p>
          <div className="flex justify-center mt-6 sm:mt-10">
            <Button
              size="lg"
              className={`h-12 sm:h-14 px-6 sm:px-8 text-base sm:text-lg ${
                email ? "cursor-pointer" : "cursor-not-allowed opacity-70"
              }`}
              onClick={handleDownload}
              disabled={!email}
            >
              <DownloadIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
              {isDownloading
                ? "Téléchargement..."
                : email
                ? "Télécharger"
                : "Connexion requise"}
            </Button>
          </div>
        </div>
        <div className="pl-1">
          <h3 className="text-xl sm:text-2xl font-bold">Félicitations ! 🎉</h3>
          <p className="text-base sm:text-lg">
            Tu as téléchargé l'extension ProjetVoltaire-inator.
          </p>
          <p className="text-base sm:text-lg">
            Tu peux retrouver le dossier "projet-voltaire-inator.zip" dans le
            dossier de téléchargement de ton ordinateur.
          </p>
        </div>
      </StepSection>
    </section>
  );
};

export default DownloadTutorial;
