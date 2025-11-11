import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import Tag from "@/components/Individuals/Tag";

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

interface DelicateSectionProps {
  userData: UserData | null;
  onUserDataUpdate: (newData: Partial<UserData>) => void;
}

export function DelicateSection({
  userData,
  onUserDataUpdate,
}: DelicateSectionProps) {
  const [isLoading, setIsLoading] = useState(false);
  const hasPaidSubscription = userData?.abonnement?.type_contrat === "pro";

  const handleManageSubscription = async () => {
    const userEmail = localStorage.getItem("userEmail");
    if (!userEmail) {
      toast.error("Une erreur est survenue, veuillez vous reconnecter");
      return;
    }

    setIsLoading(true);
    try {
      toast.promise(
        fetch("/api/create-portal-session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userEmail,
            return_url: window.location.href,
          }),
        }).then(async (response) => {
          if (!response.ok) {
            throw new Error("Erreur lors de l'accès au portail de gestion");
          }
          const { url } = await response.json();
          setTimeout(() => {
            window.location.href = url;
          }, 1);
        }),
        {
          loading: "Redirection vers le portail de gestion...",
          success: "Vous allez être redirigé vers le portail de gestion Stripe",
          error:
            "Une erreur est survenue lors de l'accès au portail de gestion",
        }
      );
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!userData?.id) return;
    setIsLoading(true);

    try {
      const deleteResponse = await fetch(`/api/users?userId=${userData.id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      });

      if (!deleteResponse.ok) {
        const errorData = await deleteResponse.json();
        throw new Error(
          errorData.error || "Erreur lors de la suppression du compte"
        );
      }

      localStorage.clear();
      document.cookie =
        "authToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";

      toast.success("Votre compte a été supprimé avec succès");
      window.location.href = "/";
    } catch (error) {
      console.error("Erreur:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue lors de la suppression du compte"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      <h2 className="text-xl font-semibold text-gray-400">Actions sensibles</h2>

      <div className="space-y-4">
        <p className="text-sm text-gray-500">
          Cette section contient des actions qui peuvent avoir des conséquences
          importantes sur votre compte. Veuillez procéder avec précaution.
        </p>

        <div className="space-y-3 flex flex-col">
          {hasPaidSubscription && (
            <button
              className="text-gray-400 text-sm hover:underline w-fit"
              disabled={isLoading}
              onClick={handleManageSubscription}
            >
              Gérer mon abonnement
            </button>
          )}

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                className="text-gray-400 text-sm hover:underline w-fit"
                disabled={isLoading}
              >
                Supprimer mon compte
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Êtes-vous sûr de vouloir supprimer votre compte ?
                </AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div className="space-y-2">
                    <div>Cette action est irréversible et entraînera :</div>
                    <ul className="list-disc pl-4 space-y-1">
                      {hasPaidSubscription && (
                        <li>
                          <div className="flex gap-2">
                            La résiliation immédiate de votre abonnement
                            <Tag text="Pro" size="small" />
                          </div>
                        </li>
                      )}
                      <li>La suppression de toutes vos données personnelles</li>
                      <li>La perte définitive de l'accès à votre compte</li>
                    </ul>
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteAccount}
                  disabled={isLoading}
                >
                  {isLoading ? "Suppression..." : "Supprimer définitivement"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </motion.div>
  );
}
