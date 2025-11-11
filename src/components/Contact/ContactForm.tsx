"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import Tag from "../Individuals/Tag";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { InfoIcon } from "lucide-react";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import SuccessMessage from "./SuccessMessage";

// Schéma de validation du formulaire
const formSchema = z.object({
  name: z.string().min(2, {
    message: "Le nom doit contenir au moins 2 caractères.",
  }),
  email: z.string().email({
    message: "Veuillez entrer une adresse email valide.",
  }),
  subject: z.string().min(5, {
    message: "Le sujet doit contenir au moins 5 caractères.",
  }),
  message: z.string().min(10, {
    message: "Le message doit contenir au moins 10 caractères.",
  }),
});

type FormValues = z.infer<typeof formSchema>;

export default function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const router = useRouter();

  // Initialisation du formulaire avec react-hook-form et zod
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  useEffect(() => {
    // Vérifier si l'utilisateur est connecté
    const userEmail = localStorage.getItem("userEmail");

    if (userEmail) {
      setIsLoggedIn(true);

      // Récupérer les informations de l'utilisateur depuis le localStorage
      const username = localStorage.getItem("username");
      const abonnementStr = localStorage.getItem("abonnement");

      if (username) {
        form.setValue("name", username);
      }

      if (userEmail) {
        form.setValue("email", userEmail);
      }

      // Vérifier si l'utilisateur a un abonnement Pro
      if (abonnementStr) {
        try {
          const abonnement = JSON.parse(abonnementStr);
          if (abonnement && abonnement.type_contrat === "pro") {
            setIsPro(true);
          }
        } catch (error) {
          console.error("Erreur lors de la lecture de l'abonnement:", error);
        }
      }
    } else {
      // Si l'utilisateur n'est pas connecté, on ne fait rien
      // Le formulaire sera désactivé
      setIsLoggedIn(false);
    }
  }, [form, router]);

  // Fonction de soumission du formulaire
  const onSubmit = async (data: FormValues) => {
    // Vérifier à nouveau si l'utilisateur est connecté avant d'envoyer
    const userEmail = localStorage.getItem("userEmail");
    if (!userEmail) {
      toast.error("Vous devez être connecté pour envoyer un message");
      router.push("/login");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          isPro,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Une erreur est survenue lors de l'envoi du message."
        );
      }

      // Réinitialiser le formulaire après succès
      form.reset();
      setIsSuccess(true);
      toast.success(
        "Votre message a été envoyé avec succès. Nous vous répondrons dans les plus brefs délais."
      );
    } catch (error) {
      console.error("Erreur lors de l'envoi du message:", error);
      toast.error(
        "Une erreur est survenue lors de l'envoi du message. Veuillez réessayer plus tard."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
  };

  if (isSuccess) {
    return <SuccessMessage onReset={handleReset} />;
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 md:p-8">
      {!isLoggedIn && (
        <div className="mb-6 p-4 bg-vert-clair border flex items-center gap-2 border-vert-petant rounded-md">
          <InfoIcon className="h-5 w-5 mr-2 text-vert-petant hidden md:block" />
          <p className="text-sm font-medium">
            Vous devez être connecté pour envoyer un message. Si vous n'avez pas
            de compte,
            <Link
              href="/signup"
              className="text-vert-petant hover:underline ml-1"
            >
              inscrivez-vous gratuitement
            </Link>
            .
          </p>
        </div>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Votre nom"
                      {...field}
                      disabled={!isLoggedIn}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="votre.email@exemple.com"
                      {...field}
                      disabled={!isLoggedIn}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sujet</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Sujet de votre message"
                    {...field}
                    disabled={!isLoggedIn}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Encadré d'information sur les attendus en cas de problème technique, affiché uniquement si l'utilisateur est connecté */}
          {isLoggedIn && (
            <div className="mb-4 p-4 bg-vert-clair border border-vert-petant rounded-md flex items-start gap-2">
              <InfoIcon className="h-5 w-5 mt-1 text-vert-petant hidden md:block flex-shrink-0" />
              <div className="text-sm text-gray-800 dark:text-gray-100">
                <span className="font-semibold">
                  Pour toute demande liée à un dysfonctionnement, merci
                  d'indiquer dans votre message&nbsp;:
                </span>
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  <li>
                    <span className="font-medium">
                      Votre système d'exploitation
                    </span>{" "}
                    (Windows ou Mac)
                  </li>
                  <li>
                    <span className="font-medium">
                      Le module et le niveau d'exercice concernés
                    </span>
                  </li>
                  <li>
                    <span className="font-medium">
                      Une description détaillée du problème rencontré
                    </span>{" "}
                    (étapes, messages d'erreur, etc.)
                  </li>
                  <li>
                    <span className="font-medium">
                      Si l'extension a bien été installée
                    </span>{" "}
                    et si l'installation s'est déroulée sans erreur
                  </li>
                  <li>
                    <span className="font-medium">
                      Une capture d'écran de l'interface de votre Projet
                      Voltaire
                    </span>{" "}
                    (si possible)
                  </li>
                </ul>
              </div>
            </div>
          )}
          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Message</FormLabel>
                <FormControl>
                  <textarea
                    className="flex min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Votre message..."
                    {...field}
                    disabled={!isLoggedIn}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex justify-between items-start flex-col md:flex-row">
            {isPro && (
              <div className="mb-6 py-4 rounded-md">
                <div className="flex items-center gap-2">
                  <Tag text="Pro" />
                  <p className="text-sm font-medium j">
                    En tant qu'utilisateur PRO, votre message sera traité en
                    priorité.
                  </p>
                </div>
              </div>
            )}
            <Button
              type="submit"
              disabled={isSubmitting || !isLoggedIn}
              className="bg-vert-petant hover:bg-vert-neutre text-black font-medium ml-auto w-full md:max-w-[200px]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                "Envoyer le message"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
