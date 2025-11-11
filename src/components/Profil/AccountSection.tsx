"use client";

import { User, Mail, Phone, Pencil, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useEdit } from "@/context/EditContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useAuth } from "@/context/AuthContext";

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

interface AccountSectionProps {
  userData: UserData | null;
  onUserDataUpdate: (newData: Partial<UserData>) => void;
}

const validatePhoneNumber = (phone: string) => {
  // Format français : +33 X XX XX XX XX ou 0X XX XX XX XX
  const phoneRegex = /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/;
  return phone === "" || phoneRegex.test(phone.replace(/\s/g, ""));
};

const validateEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export function AccountSection({
  userData,
  onUserDataUpdate,
}: AccountSectionProps) {
  const { currentlyEditing, setCurrentlyEditing } = useEdit();
  const { setUser, user } = useAuth();
  const [formData, setFormData] = useState({
    username: userData?.username || "",
    email: userData?.email || "",
    phone: userData?.phone || "",
  });
  const [formErrors, setFormErrors] = useState({
    username: "",
    email: "",
    phone: "",
  });
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [isModified, setIsModified] = useState(false);

  const isEditing = currentlyEditing === "account";

  useEffect(() => {
    if (!isEditing) {
      setFormData({
        username: userData?.username || "",
        email: userData?.email || "",
        phone: userData?.phone || "",
      });
      setFormErrors({
        username: "",
        email: "",
        phone: "",
      });
      setIsModified(false);
    }
  }, [isEditing, userData]);

  const validateForm = () => {
    const errors = {
      username: "",
      email: "",
      phone: "",
    };
    let isValid = true;

    // Validation du pseudo
    if (formData.username.trim().length < 3) {
      errors.username = "Le pseudo doit contenir au moins 3 caractères";
      isValid = false;
    }

    // Validation de l'email
    if (!validateEmail(formData.email)) {
      errors.email = "L'adresse email n'est pas valide";
      isValid = false;
    }

    // Validation du téléphone
    if (formData.phone && !validatePhoneNumber(formData.phone)) {
      errors.phone =
        "Le numéro de téléphone n'est pas valide (format français requis)";
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Vérifier si les données ont réellement changé par rapport aux données initiales
    const hasChanged = {
      username: value !== userData?.username,
      email: value !== userData?.email,
      phone: value !== userData?.phone,
    }[field];

    setIsModified(
      field === "username"
        ? hasChanged ||
            formData.email !== userData?.email ||
            formData.phone !== userData?.phone
        : field === "email"
        ? hasChanged ||
          formData.username !== userData?.username ||
          formData.phone !== userData?.phone
        : field === "phone"
        ? hasChanged ||
          formData.username !== userData?.username ||
          formData.email !== userData?.email
        : false
    );

    // Effacer l'erreur du champ modifié
    setFormErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  const handleEdit = () => {
    setCurrentlyEditing("account");
  };

  const handleCancel = () => {
    setCurrentlyEditing(null);
  };

  const handleSave = async () => {
    if (!userData?.id || !isModified) return;

    if (!validateForm()) {
      toast.error("Veuillez corriger les erreurs avant de sauvegarder");
      return;
    }

    // Vérifier si l'email a changé
    if (formData.email !== userData.email) {
      try {
        if (!validateEmail(formData.email)) {
          toast.error("L'adresse email n'est pas valide");
          return;
        }

        const checkEmailResponse = await fetch(
          `/api/users?email=${formData.email}`
        );
        const existingUsers = await checkEmailResponse.json();

        if (Array.isArray(existingUsers) && existingUsers.length > 0) {
          toast.error(
            "Cette adresse email est déjà utilisée par un autre compte"
          );
          return;
        }

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const sendResponse = await fetch("/api/send", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: JSON.stringify({
            email: formData.email,
            code: code,
          }),
        });

        if (!sendResponse.ok) {
          const errorData = await sendResponse.json();
          throw new Error(
            errorData.message ||
              "Erreur lors de l'envoi du code de vérification"
          );
        }

        setNewEmail(formData.email);
        setIsVerifyingEmail(true);
        return;
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Une erreur est survenue lors de l'envoi du code de vérification. Veuillez réessayer plus tard."
        );
        return;
      }
    }

    // Vérifier si des modifications ont été apportées aux autres champs
    const hasChanges =
      formData.username !== userData.username ||
      formData.phone !== userData.phone;
    if (!hasChanges) {
      setIsModified(false);
      setCurrentlyEditing(null);
      return;
    }

    // Mettre à jour les autres champs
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
            username: formData.username,
            phone: formData.phone || null,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erreur lors de la mise à jour");
      }

      // Mettre à jour le state local
      onUserDataUpdate({
        username: formData.username,
        phone: formData.phone || null,
      });

      // Mettre à jour le localStorage
      localStorage.setItem("username", formData.username);
      localStorage.setItem("userPhone", formData.phone || "null");

      // Mettre à jour le contexte d'authentification
      if (user) {
        setUser({
          ...user,
          username: formData.username,
          phone: formData.phone || null,
        });
      }

      toast.success("Vos informations ont été mises à jour avec succès");
      setIsModified(false);
      setCurrentlyEditing(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue lors de la mise à jour de vos informations. Veuillez réessayer plus tard."
      );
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
      setIsModified(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Une erreur est survenue"
      );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Informations de compte</h2>
        <div className="flex gap-2 relative">
          <AnimatePresence mode="wait">
            {isEditing ? (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="flex gap-2"
              >
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:text-red-600 hover:bg-transparent whitespace-nowrap"
                  onClick={handleCancel}
                >
                  <X className="h-4 w-4 mr-2" />
                  Annuler
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSave}
                  disabled={!isModified}
                  className="text-vert-petant hover:text-vert-petant/80 hover:bg-transparent whitespace-nowrap"
                >
                  <Pencil className="h-4 w-4 mr-2" />
                  Sauvegarder
                </Button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-vert-petant hover:text-vert-petant/80 hover:bg-transparent whitespace-nowrap"
                  onClick={handleEdit}
                  disabled={
                    currentlyEditing !== null && currentlyEditing !== "account"
                  }
                >
                  <Pencil className="h-4 w-4 mr-2" />
                  Modifier
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="space-y-4 p-6 bg-gray-50 rounded-lg">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-vert-petant" />
              <p className="text-sm font-medium">Pseudo</p>
            </div>
            <div className="h-10 ml-7">
              {isEditing ? (
                <div className="space-y-1">
                  <Input
                    value={formData.username}
                    onChange={(e) =>
                      handleInputChange("username", e.target.value)
                    }
                    placeholder="Votre pseudo"
                    className={`w-full ${
                      formErrors.username ? "border-red-500" : ""
                    }`}
                  />
                  {formErrors.username && (
                    <p className="text-xs text-red-500">
                      {formErrors.username}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-600 leading-10">
                  {userData?.username || "Non spécifié"}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-vert-petant" />
              <p className="text-sm font-medium">Email</p>
            </div>
            <div className="h-10 ml-7">
              {isEditing ? (
                <div className="space-y-1">
                  <Input
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="Votre email"
                    type="email"
                    className={`w-full ${
                      formErrors.email ? "border-red-500" : ""
                    }`}
                  />
                  {formErrors.email && (
                    <p className="text-xs text-red-500">{formErrors.email}</p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-600 leading-10">
                  {userData?.email || "Non spécifié"}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-vert-petant" />
              <p className="text-sm font-medium">Téléphone</p>
            </div>
            <div className="h-10 ml-7">
              {isEditing ? (
                <div className="space-y-1">
                  <Input
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    placeholder="Votre numéro de téléphone (format français)"
                    type="tel"
                    className={`w-full ${
                      formErrors.phone ? "border-red-500" : ""
                    }`}
                  />
                  {formErrors.phone && (
                    <p className="text-xs text-red-500">{formErrors.phone}</p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-600 leading-10">
                  {userData?.phone || "Non spécifié"}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={isVerifyingEmail} onOpenChange={setIsVerifyingEmail}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Vérification de l'email</DialogTitle>
            <DialogDescription>
              Un code de vérification a été envoyé à {newEmail}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Input
              placeholder="Code de vérification à 6 chiffres"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              maxLength={6}
              type="text"
              pattern="[0-9]*"
              inputMode="numeric"
            />
            <Button
              onClick={handleVerifyEmail}
              className="w-full"
              disabled={verificationCode.length !== 6}
            >
              Vérifier
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
