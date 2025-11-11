"use client";

import { User, Mail, Phone, Key, Calendar, CreditCard } from "lucide-react";
import { EditableInput } from "@/components/Individuals/EditableInput";
import { toast } from "sonner";
import { useState } from "react";
import { Button } from "@/components/ui/button";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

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

interface ProfilContentProps {
  userData: UserData | null;
  section: "compte" | "extension";
  onUserDataUpdate: (newData: Partial<UserData>) => void;
}

export function ProfilContent({
  userData,
  section,
  onUserDataUpdate,
}: ProfilContentProps) {
  const [editingField, setEditingField] = useState<string | null>(null);
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [newEmail, setNewEmail] = useState("");

  const updateUserField = async (
    field: keyof UserData,
    value: string | null
  ) => {
    if (!userData?.id) return;

    const currentValue = userData[field]?.toString() || "";
    if (value !== null && currentValue === value) {
      toast.info("Aucun changement détecté");
      setEditingField(null);
      return;
    }

    if (field === "email" && value) {
      try {
        const toastId = toast.loading("Vérification de l'email...");

        const checkEmailResponse = await fetch(`/api/users?email=${value}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        });

        const existingUsers = await checkEmailResponse.json();

        if (Array.isArray(existingUsers) && existingUsers.length > 0) {
          toast.dismiss(toastId);
          toast.error("Un compte existe déjà avec cet email");
          setEditingField(null);
          return;
        }

        await new Promise((resolve) => setTimeout(resolve, 200));

        toast.dismiss(toastId);
        const sendCodeToastId = toast.loading(
          "Envoi du code de vérification..."
        );

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const response = await fetch("/api/send", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: JSON.stringify({
            email: value,
            code: code,
          }),
        });

        if (!response.ok) {
          throw new Error("Erreur lors de l'envoi du code");
        }

        toast.dismiss(sendCodeToastId);
        toast.success("Code de vérification envoyé !");

        setNewEmail(value);
        setIsVerifyingEmail(true);
        return;
      } catch (error) {
        toast.error("Impossible d'envoyer le code de vérification");
        setEditingField(null);
        return;
      }
    }

    try {
      const response = await fetch(
        `/api/users?email=${encodeURIComponent(userData.email)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: JSON.stringify({
            [field]: value,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Erreur lors de la mise à jour");
      }

      onUserDataUpdate({ [field]: value });
      toast.success("Vos informations ont été mises à jour.");
      setEditingField(null);
    } catch (error) {
      toast.error("Impossible de mettre à jour vos informations.");
      setEditingField(null);
    }
  };

  const handleStartEdit = (field: string) => {
    if (editingField && editingField !== field) {
      toast.warning(
        "Veuillez terminer la modification en cours avant d'en commencer une nouvelle"
      );
      return false;
    }
    setEditingField(field);
    return true;
  };

  const handleCancelEdit = () => {
    setEditingField(null);
  };

  const handleDeleteAccount = async () => {
    if (!userData) return;

    try {
      const response = await fetch("/api/send-deletion-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de l'envoi de la demande");
      }

      toast.success("Votre demande de suppression a été envoyée avec succès.");
    } catch (error) {
      toast.error("Erreur lors de l'envoi de la demande de suppression.");
    }
  };

  const handleVerifyEmail = async () => {
    try {
      const verifyResponse = await fetch("/api/verify-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({
          email: newEmail,
          code: verificationCode,
        }),
      });

      if (!verifyResponse.ok) {
        throw new Error("Code incorrect");
      }

      const updateResponse = await fetch(
        `/api/users?email=${encodeURIComponent(userData?.email || "")}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: JSON.stringify({
            email: newEmail,
          }),
        }
      );

      if (!updateResponse.ok) {
        throw new Error("Erreur lors de la mise à jour de l'email");
      }

      onUserDataUpdate({ email: newEmail });
      localStorage.setItem("userEmail", newEmail);
      toast.success("Email mis à jour avec succès");
      setIsVerifyingEmail(false);
      setEditingField(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Une erreur est survenue"
      );
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR");
  };

  if (section === "compte") {
    return (
      <>
        <div className="space-y-8 p-4">
          <h2 className="text-2xl font-bold mb-4">Paramètres du compte</h2>
          <div className="space-y-6">
            <EditableInput
              icon={User}
              title="Pseudo"
              fieldName="username"
              content={userData?.username || "Non spécifié"}
              onSave={(value) => updateUserField("username", value)}
              onStartEdit={() => handleStartEdit("username")}
              onCancelEdit={handleCancelEdit}
              isLocked={!!editingField && editingField !== "username"}
              required
            />
            <EditableInput
              icon={Mail}
              title="Email"
              fieldName="email"
              content={userData?.email || "Non spécifié"}
              onSave={(value) => updateUserField("email", value)}
              onStartEdit={() => handleStartEdit("email")}
              onCancelEdit={handleCancelEdit}
              isLocked={!!editingField && editingField !== "email"}
              required
            />
            <EditableInput
              icon={Phone}
              title="Téléphone"
              fieldName="phone"
              content={userData?.phone || "Non spécifié"}
              onSave={(value) => updateUserField("phone", value)}
              onStartEdit={() => handleStartEdit("phone")}
              onCancelEdit={handleCancelEdit}
              isLocked={!!editingField && editingField !== "phone"}
            />

            <div className="pt-8 border-t">
              <h3 className="text-xl font-semibold mb-4">Abonnement</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  <span className="font-medium">Type d'abonnement:</span>
                  <span className="text-muted-foreground">
                    {userData?.abonnement?.type_contrat || "Free"}
                  </span>
                </div>
                {userData?.abonnement && (
                  <>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      <span className="font-medium">Date de début:</span>
                      <span className="text-muted-foreground">
                        {formatDate(userData.abonnement.date_debut)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      <span className="font-medium">Date d'expiration:</span>
                      <span className="text-muted-foreground">
                        {formatDate(userData.abonnement.date_expiration)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      <span className="font-medium">Récurrence:</span>
                      <span className="text-muted-foreground">
                        {userData.abonnement.reccurence}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="pt-8 border-t">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive">Supprimer mon compte</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Êtes-vous absolument sûr ?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Cette action enverra une demande de suppression de votre
                      compte. Cette opération ne peut pas être annulée une fois
                      la demande traitée.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-red-600 text-white hover:bg-red-700"
                      onClick={handleDeleteAccount}
                    >
                      Confirmer la suppression
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>

        <Dialog open={isVerifyingEmail} onOpenChange={setIsVerifyingEmail}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Vérification du nouvel email</DialogTitle>
              <DialogDescription>
                Un code de vérification a été envoyé à {newEmail}. Veuillez
                entrer ce code pour confirmer le changement d'email.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Code de vérification"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                maxLength={6}
                type="text"
                pattern="[0-9]*"
                inputMode="numeric"
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsVerifyingEmail(false);
                    setEditingField(null);
                  }}
                >
                  Annuler
                </Button>
                <Button onClick={handleVerifyEmail}>Vérifier</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <div className="space-y-8 p-4">
      <h2 className="text-2xl font-bold mb-4">Extension</h2>
      <EditableInput
        icon={Key}
        title="ID Extension"
        fieldName="extension_id"
        content={userData?.extension_id || "Non spécifié"}
        onSave={(value) => updateUserField("extension_id", value)}
        onStartEdit={() => handleStartEdit("extension_id")}
        onCancelEdit={handleCancelEdit}
        isLocked={!!editingField && editingField !== "extension_id"}
      />
    </div>
  );
}
