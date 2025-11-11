"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Puzzle, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { useEdit } from "@/context/EditContext";
import { motion, AnimatePresence } from "framer-motion";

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

interface ExtensionSectionProps {
  userData: UserData | null;
  onUserDataUpdate: (newData: Partial<UserData>) => void;
}

const validateExtensionId = (id: string) => {
  // L'ID de l'extension doit être une chaîne alphabétiques de 32 caractères
  const extensionIdRegex = /^[a-z]{32}$/;
  return id === "" || extensionIdRegex.test(id);
};

export function ExtensionSection({
  userData,
  onUserDataUpdate,
}: ExtensionSectionProps) {
  const { currentlyEditing, setCurrentlyEditing } = useEdit();
  const [formData, setFormData] = useState({
    extension_id: userData?.extension_id || "",
  });
  const [formError, setFormError] = useState("");
  const [isModified, setIsModified] = useState(false);

  const isEditing = currentlyEditing === "extension";

  useEffect(() => {
    if (!isEditing) {
      setFormData({
        extension_id: userData?.extension_id || "",
      });
      setFormError("");
      setIsModified(false);
    }
  }, [isEditing, userData]);

  const validateForm = () => {
    if (formData.extension_id && !validateExtensionId(formData.extension_id)) {
      setFormError(
        "L'ID de l'extension doit contenir 32 caractères alphabétiques"
      );
      return false;
    }
    setFormError("");
    return true;
  };

  const handleInputChange = (value: string) => {
    setFormData({ extension_id: value });
    setIsModified(value !== userData?.extension_id);
    setFormError("");
  };

  const handleEdit = () => {
    setCurrentlyEditing("extension");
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
            extension_id: formData.extension_id || null,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erreur lors de la mise à jour");
      }

      onUserDataUpdate({
        extension_id: formData.extension_id || null,
      });

      // Mettre à jour le localStorage avec la nouvelle valeur (ou "null" si vide)
      localStorage.setItem("extension_id", formData.extension_id || "null");

      toast.success("ID de l'extension mis à jour avec succès");
      setIsModified(false);
      setCurrentlyEditing(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue lors de la mise à jour de l'ID de l'extension. Veuillez réessayer plus tard."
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
        <h2 className="text-xl font-semibold">Extension</h2>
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
                    currentlyEditing !== null &&
                    currentlyEditing !== "extension"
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
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Puzzle className="h-5 w-5 text-vert-petant" />
            <p className="text-sm font-medium">ID de l'extension</p>
          </div>
          <div className="h-10 ml-7">
            {isEditing ? (
              <div className="space-y-1">
                <Input
                  value={formData.extension_id}
                  onChange={(e) => handleInputChange(e.target.value)}
                  placeholder="ex: agdghilfterdboamghjamhnoldjmhg"
                  className={`w-full ${formError ? "border-red-500" : ""}`}
                />
                {formError && (
                  <p className="text-xs text-red-500">{formError}</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-600 leading-10">
                {userData?.extension_id || "Non spécifié"}
              </p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
