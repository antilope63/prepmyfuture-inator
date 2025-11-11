"use client";

import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { useState } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";

const emailSchema = z
  .object({
    email: z.string().email({
      message: "Veuillez entrer une adresse email valide.",
    }),
    password: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères")
      .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule")
      .regex(/[a-z]/, "Le mot de passe doit contenir au moins une minuscule")
      .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre")
      .regex(
        /[^A-Za-z0-9]/,
        "Le mot de passe doit contenir au moins un caractère spécial"
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

const verificationSchema = z.object({
  code: z.string().min(6, "Le code de vérification doit contenir 6 chiffres"),
  username: z.string().min(3, "Le pseudo doit contenir au moins 3 caractères"),
});

export function SignupForm() {
  const router = useRouter();
  const [isVerifying, setIsVerifying] = useState(false);
  const [storedPassword, setStoredPassword] = useState("");
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const emailForm = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onTouched",
  });

  const verificationForm = useForm<z.infer<typeof verificationSchema>>({
    resolver: zodResolver(verificationSchema),
    defaultValues: {
      code: "",
      username: "",
    },
  });

  async function onEmailSubmit(values: z.infer<typeof emailSchema>) {
    try {
      setIsSendingCode(true);

      // Vérifier si l'email existe déjà
      const response = await fetch(`/api/users?email=${values.email}`);
      const userData = await response.json();

      // Si l'utilisateur existe déjà
      if (Array.isArray(userData) && userData.length > 0) {
        toast.error("Un compte existe déjà avec cet email", {
          action: {
            label: "Se connecter",
            onClick: () => {
              localStorage.setItem("loginEmail", values.email);
              router.push("/login");
            },
          },
        });
        setIsSendingCode(false);
        return;
      }

      setEmail(values.email);
      setStoredPassword(values.password);

      try {
        const sendResponse = await fetch("/api/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: values.email,
            code: Math.floor(100000 + Math.random() * 900000).toString(),
          }),
        });

        const sendData = await sendResponse.json();

        if (!sendResponse.ok) {
          throw new Error(sendData.error || "Erreur lors de l'envoi du code");
        }

        verificationForm.reset();
        setIsVerifying(true);
        toast.success("Code de vérification envoyé !");
      } catch (error) {
        throw error;
      }
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Une erreur inconnue est survenue.");
      }
    } finally {
      setIsSendingCode(false);
    }
  }

  async function onVerificationSubmit(
    values: z.infer<typeof verificationSchema>
  ) {
    setIsLoading(true);

    try {
      const response = await fetch("/api/createuser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          code: values.code,
          password: storedPassword,
          username: values.username,
        }),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de la vérification du code");
      }

      const responseData = await response.json();
      const { token } = responseData;

      // Récupérer les données de l'utilisateur nouvellement créé
      const userResponse = await fetch(`/api/users?email=${email}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!userResponse.ok) {
        throw new Error(
          "Erreur lors de la récupération des données utilisateur"
        );
      }

      const userData = await userResponse.json();
      const userId = userData[0]?.id;
      const stripe_customer_id = userData[0]?.stripe_customer_id;

      if (!userId) {
        throw new Error("ID utilisateur non trouvé");
      }

      localStorage.setItem("authToken", token);
      localStorage.setItem("userEmail", email);
      localStorage.setItem("userPhone", "null");
      localStorage.setItem("username", values.username);
      localStorage.setItem("stripe_customer_id", stripe_customer_id || "");
      localStorage.setItem("extension_id", "null");
      localStorage.setItem(
        "abonnement",
        JSON.stringify({
          type_contrat: "free",
          date_debut: new Date().toISOString(),
          date_expiration: new Date(
            Date.now() + 365 * 24 * 60 * 60 * 1000
          ).toISOString(),
          reccurence: "annuel",
        })
      );

      document.cookie = `authToken=${token}; path=/; max-age=2592000`;

      // Créer l'abonnement gratuit
      const abonnementResponse = await fetch("/api/abonnements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: userId,
          type_contrat: "free",
          date_debut: new Date().toISOString(),
          date_expiration: new Date(
            Date.now() + 365 * 24 * 60 * 60 * 1000
          ).toISOString(), // 1 an
          reccurence: "annuel",
        }),
      });

      if (!abonnementResponse.ok) {
        console.error("Erreur lors de la création de l'abonnement");
      }

      toast.success("Inscription réussie !");
      router.push("/");
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Une erreur inconnue est survenue.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-6">
      {!isVerifying ? (
        <Form {...emailForm}>
          <form
            onSubmit={emailForm.handleSubmit(onEmailSubmit)}
            className="space-y-4"
          >
            <FormField
              control={emailForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="nom@exemple.fr"
                      type="email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={emailForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mot de passe</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        placeholder="Votre mot de passe"
                        type={showPassword ? "text" : "password"}
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={emailForm.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirmer le mot de passe</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        placeholder="Confirmez votre mot de passe"
                        type={showConfirmPassword ? "text" : "password"}
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="w-full"
              disabled={!emailForm.formState.isValid || isSendingCode}
            >
              {isSendingCode ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                "S'inscrire et recevoir le code"
              )}
            </Button>
          </form>
        </Form>
      ) : (
        <Form {...verificationForm}>
          <div className="space-y-2 mb-4">
            <p className="text-sm text-muted-foreground">
              Un code de vérification a été envoyé à {email}
            </p>
            <Button
              variant="link"
              className="p-0 h-auto font-normal"
              onClick={() => {
                setIsVerifying(false);
                verificationForm.reset();
              }}
            >
              Changer d'email
            </Button>
          </div>
          <form
            onSubmit={verificationForm.handleSubmit(onVerificationSubmit)}
            className="space-y-4"
          >
            <FormField
              control={verificationForm.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pseudo</FormLabel>
                  <FormControl>
                    <Input placeholder="Votre pseudo" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={verificationForm.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Code de vérification</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="123456"
                      maxLength={6}
                      type="text"
                      pattern="[0-9]*"
                      inputMode="numeric"
                      autoComplete="off"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Création du compte...
                </>
              ) : (
                "Créer mon compte"
              )}
            </Button>
          </form>
        </Form>
      )}

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">Ou</span>
        </div>
      </div>

      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          Déjà un compte ?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
