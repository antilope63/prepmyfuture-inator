"use client";

import { LucideIcon } from "lucide-react";
import { ActionIcon } from "@/components/Individuals/ActionIcon";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { z } from "zod";
import { userSchemas } from "@/lib/validations";

interface EditableInputProps {
  icon: LucideIcon;
  title: string;
  content: string;
  fieldName: keyof typeof userSchemas;
  onSave: (newValue: string | null) => Promise<void>;
  onStartEdit: () => boolean;
  onCancelEdit: () => void;
  isLocked: boolean;
  required?: boolean;
}

export function EditableInput({
  icon: Icon,
  title,
  content,
  fieldName,
  onSave,
  onStartEdit,
  onCancelEdit,
  isLocked,
  required = false,
}: EditableInputProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(content);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartEdit = () => {
    if (isLocked) {
      toast.warning(
        "Veuillez terminer la modification en cours avant d'en commencer une nouvelle"
      );
      return;
    }
    if (onStartEdit()) {
      setIsEditing(true);
      setValue(content === "Non spécifié" ? "" : content);
      setError(null);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError(null);
    onCancelEdit();
  };

  const validateField = (value: string) => {
    try {
      const schema = userSchemas[fieldName];
      if (!schema) return true;

      if (required && !value) {
        throw new Error("Ce champ est requis");
      }

      schema.parse(value);
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        setError(error.errors[0].message);
      } else if (error instanceof Error) {
        setError(error.message);
      }
      return false;
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Êtes-vous sûr de vouloir supprimer ce numéro de téléphone ?"
    );
    if (confirmed) {
      try {
        setIsLoading(true);
        await onSave(null);
        toast.success("Numéro de téléphone supprimé.");
        setIsEditing(false);
        onCancelEdit();
      } catch (error) {
        toast.error("Erreur lors de la suppression du numéro de téléphone.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSave = async () => {
    if (!validateField(value)) return;

    if (value === (content === "Non spécifié" ? "" : content)) {
      toast.info("Aucun changement détecté");
      setIsEditing(false);
      onCancelEdit();
      return;
    }

    try {
      setIsLoading(true);
      await onSave(value);
      setIsEditing(false);
      setError(null);
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
      toast.error("Erreur lors de la sauvegarde");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setValue(content === "Non spécifié" ? "" : content);
  }, [content]);

  return (
    <div className="flex flex-col space-y-2">
      <div className="flex items-center space-x-2">
        <div className="flex items-center space-x-2 flex-1">
          <Icon className="h-5 w-5 text-gray-500" />
          <h3 className="text-lg font-semibold">
            {title}
            {required && <span className="text-vert-petant ml-1">*</span>}
          </h3>
        </div>
        {fieldName === "phone" && isEditing ? (
          <ActionIcon type="delete" onClick={handleDelete} />
        ) : (
          <ActionIcon type="edit" onClick={handleStartEdit} />
        )}
      </div>
      {!isEditing ? (
        <p className="text-gray-700 h-[40px]">{content}</p>
      ) : (
        <div className="space-y-2">
          <Input
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            className="max-w-md"
            disabled={isLoading}
            required={required}
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      )}
      {isEditing && (
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCancel}
            disabled={isLoading}
          >
            Annuler
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={isLoading || !!error}
          >
            Sauvegarder
          </Button>
        </div>
      )}
    </div>
  );
}
