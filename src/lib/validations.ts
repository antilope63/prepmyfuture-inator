import { z } from "zod";

// Regex pour le numéro de téléphone français
const phoneRegex = /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/;

export const userSchemas = {
  username: z
    .string()
    .min(3, "Le pseudo doit contenir au moins 3 caractères")
    .max(30, "Le pseudo ne peut pas dépasser 30 caractères"),
    
  email: z
    .string()
    .email("Veuillez entrer une adresse email valide")
    .min(1, "L'email est requis"),
    
  phone: z
    .string()
    .regex(phoneRegex, "Veuillez entrer un numéro de téléphone valide")
    .nullable()
    .optional(),
    
  extension_id: z
    .string()
    .nullable()
    .optional(),
}; 