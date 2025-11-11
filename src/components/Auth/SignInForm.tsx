"use client";

import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import Link from "next/link";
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

const signinSchema = z.object({
  email: z.string().email({
    message: "Veuillez entrer une adresse email valide.",
  }),
  password: z.string().min(1, "Le mot de passe est requis"),
});

const emailSchema = z.object({
  email: z.string().email({
    message: "Veuillez entrer une adresse email valide.",
  }),
});

const verificationSchema = z.object({
  code: z
    .string()
    .regex(
      /^\d{6}$/,
      "Le code de vérification doit contenir exactement 6 chiffres"
    ),
});

const passwordSchema = z
  .object({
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

type ForgotPasswordStep =
  | "login"
  | "forgot-email"
  | "forgot-verification"
  | "forgot-password";

interface SignInFormProps {
  onForgotPasswordStateChange?: (inForgotPasswordFlow: boolean) => void;
}

export function SignInForm({ onForgotPasswordStateChange }: SignInFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [forgotStep, setForgotStep] = useState<ForgotPasswordStep>("login");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotCode, setForgotCode] = useState("");

  // Notifier le parent lorsque l'état du flux de mot de passe oublié change
  useEffect(() => {
    if (onForgotPasswordStateChange) {
      onForgotPasswordStateChange(forgotStep !== "login");
    }
  }, [forgotStep, onForgotPasswordStateChange]);

  const form = useForm<z.infer<typeof signinSchema>>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const emailForm = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: "",
    },
  });

  const verificationForm = useForm<z.infer<typeof verificationSchema>>({
    resolver: zodResolver(verificationSchema),
    defaultValues: {
      code: "",
    },
  });

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    // Récupérer l'email stocké
    const storedEmail = localStorage.getItem("loginEmail");
    if (storedEmail) {
      form.setValue("email", storedEmail);
      localStorage.removeItem("loginEmail"); // Nettoyer après utilisation
    }
  }, [form]);

  // Réinitialiser spécifiquement le formulaire de vérification lorsqu'on entre dans cette étape
  useEffect(() => {
    if (forgotStep === "forgot-verification") {
      verificationForm.reset();
    }
  }, [forgotStep, verificationForm]);

  // Reset les formulaires lors du changement d'étape
  useEffect(() => {
    if (forgotStep === "forgot-password") {
      passwordForm.reset({ password: "", confirmPassword: "" });
    } else if (forgotStep === "forgot-email") {
      emailForm.reset({ email: forgotEmail });
    }
  }, [forgotStep, passwordForm, emailForm, forgotEmail]);

  async function onSubmit(values: z.infer<typeof signinSchema>) {
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: values.email,
          password: values.password,
        }),
      });

      if (!response.ok) {
        throw new Error("Email ou mot de passe incorrect");
      }

      const { token } = await response.json();
      localStorage.setItem("authToken", token);
      localStorage.setItem("userEmail", values.email);

      // Récupération des informations utilisateur
      const userResponse = await fetch(`/api/users?email=${values.email}`);
      if (userResponse.ok) {
        const userData = await userResponse.json();
        if (userData.length > 0) {
          const user = userData[0];

          // Stocker le stripe_customer_id
          localStorage.setItem(
            "stripe_customer_id",
            user.stripe_customer_id || ""
          );

          // Stocker l'extension_id
          localStorage.setItem("extension_id", user.extension_id || "null");

          // Récupérer l'abonnement avec l'ID utilisateur
          const abonnementResponse = await fetch(
            `/api/abonnements?user_id=${user.id}`
          );
          if (abonnementResponse.ok) {
            const abonnementData = await abonnementResponse.json();
            localStorage.setItem(
              "abonnement",
              JSON.stringify({
                type_contrat: abonnementData.type_contrat,
                date_debut: abonnementData.date_debut,
                date_expiration: abonnementData.date_expiration,
                reccurence: abonnementData.reccurence,
              })
            );
          } else {
            // Abonnement gratuit par défaut
            localStorage.setItem(
              "abonnement",
              JSON.stringify({
                type_contrat: "free",
                date_debut: new Date().toISOString(),
                date_expiration: null,
                reccurence: null,
              })
            );
          }

          localStorage.setItem(
            "userPhone",
            user.phone !== null ? user.phone : "null"
          );
          localStorage.setItem(
            "username",
            user.username !== null ? user.username : "null"
          );
        }
      }

      // Stocker le token dans un cookie
      document.cookie = `authToken=${token}; path=/; max-age=2592000`; // expire dans 30 jours

      toast.success("Connexion réussie !");
      router.push("/");
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Une erreur est survenue lors de la connexion");
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function onEmailSubmit(values: z.infer<typeof emailSchema>) {
    setIsLoading(true);
    try {
      // Vérifier d'abord si un compte existe avec cet email
      const checkUserResponse = await fetch(
        `/api/users/check-email?email=${encodeURIComponent(values.email)}`
      );

      if (!checkUserResponse.ok) {
        const errorData = await checkUserResponse.json();
        if (errorData.error === "user_not_found") {
          throw new Error("Aucun compte n'existe avec cette adresse email.");
        }
        throw new Error(
          errorData.error || "Erreur lors de la vérification de l'email"
        );
      }

      // Si nous arrivons ici, l'utilisateur existe, on peut envoyer le code
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: values.email,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Erreur lors de l'envoi du code");
      }

      // Créer une nouvelle instance du formulaire de vérification
      verificationForm.reset();

      // D'abord mettre à jour l'email
      setForgotEmail(values.email);

      // Déférer le changement d'étape pour permettre au DOM de se mettre à jour
      setTimeout(() => {
        setForgotStep("forgot-verification");
      }, 0);

      toast.success("Code de vérification envoyé à votre adresse email !");
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Une erreur est survenue lors de l'envoi du code");
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function onVerificationSubmit(
    values: z.infer<typeof verificationSchema>
  ) {
    setIsLoading(true);
    try {
      // Vérifier le code avant de passer à l'étape suivante
      const response = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: forgotEmail,
          code: values.code,
          type: "password-reset",
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Code de vérification incorrect");
      }

      setForgotCode(values.code);
      setForgotStep("forgot-password");
      toast.success("Code vérifié avec succès !");
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Une erreur est survenue lors de la vérification du code");
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function onPasswordSubmit(values: z.infer<typeof passwordSchema>) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: forgotEmail,
          code: forgotCode,
          newPassword: values.password,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.error || "Erreur lors de la réinitialisation du mot de passe"
        );
      }

      const data = await response.json();
      const { token, user } = data;

      // Connecter l'utilisateur
      localStorage.setItem("authToken", token);
      localStorage.setItem("userEmail", forgotEmail);
      localStorage.setItem("username", user.username || "");
      localStorage.setItem("userPhone", user.phone || "null");
      localStorage.setItem("stripe_customer_id", user.stripe_customer_id || "");
      localStorage.setItem("extension_id", user.extension_id || "null");

      // Récupérer l'abonnement
      try {
        const abonnementResponse = await fetch(
          `/api/abonnements?user_id=${user.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (abonnementResponse.ok) {
          const abonnementData = await abonnementResponse.json();
          localStorage.setItem(
            "abonnement",
            JSON.stringify({
              type_contrat: abonnementData.type_contrat,
              date_debut: abonnementData.date_debut,
              date_expiration: abonnementData.date_expiration,
              reccurence: abonnementData.reccurence,
            })
          );
        } else {
          // Abonnement gratuit par défaut
          localStorage.setItem(
            "abonnement",
            JSON.stringify({
              type_contrat: "free",
              date_debut: new Date().toISOString(),
              date_expiration: null,
              reccurence: null,
            })
          );
        }
      } catch (abonnementError) {
        console.error(
          "Erreur lors de la récupération de l'abonnement",
          abonnementError
        );
      }

      // Stocker le token dans un cookie
      document.cookie = `authToken=${token}; path=/; max-age=2592000`; // expire dans 30 jours

      toast.success("Mot de passe réinitialisé avec succès !");
      router.push("/");
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error(
          "Une erreur est survenue lors de la réinitialisation du mot de passe"
        );
      }
    } finally {
      setIsLoading(false);
    }
  }

  if (forgotStep === "forgot-email") {
    return (
      <div className="grid gap-6">
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setForgotStep("login")}
            className="px-0"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <h2 className="text-lg font-semibold">Mot de passe oublié</h2>
          <div className="w-10"></div> {/* Espace pour équilibrer */}
        </div>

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
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                "Envoyer le code"
              )}
            </Button>
          </form>
        </Form>
      </div>
    );
  }

  if (forgotStep === "forgot-verification") {
    return (
      <div className="grid gap-6">
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setForgotStep("forgot-email")}
            className="px-0"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <h2 className="text-lg font-semibold">Vérification</h2>
          <div className="w-10"></div> {/* Espace pour équilibrer */}
        </div>

        <Form {...verificationForm} key="verification-form">
          <form
            onSubmit={verificationForm.handleSubmit(onVerificationSubmit)}
            className="space-y-4"
          >
            <FormField
              control={verificationForm.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Code de vérification</FormLabel>
                  <FormControl>
                    <Input
                      key="verification-input"
                      placeholder="123456"
                      {...field}
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      autoComplete="one-time-code"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <p className="text-sm text-muted-foreground">
              Un code de vérification a été envoyé à{" "}
              <strong>{forgotEmail}</strong>
            </p>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Vérification en cours...
                </>
              ) : (
                "Vérifier le code"
              )}
            </Button>
          </form>
        </Form>
      </div>
    );
  }

  if (forgotStep === "forgot-password") {
    return (
      <div className="grid gap-6">
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setForgotStep("forgot-verification")}
            className="px-0"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <h2 className="text-lg font-semibold">Nouveau mot de passe</h2>
          <div className="w-10"></div> {/* Espace pour équilibrer */}
        </div>

        <Form {...passwordForm}>
          <form
            onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
            className="space-y-4"
          >
            <FormField
              control={passwordForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nouveau mot de passe</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        placeholder="Votre nouveau mot de passe"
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
              control={passwordForm.control}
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
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Réinitialisation en cours...
                </>
              ) : (
                "Réinitialiser le mot de passe"
              )}
            </Button>
          </form>
        </Form>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="nom@exemple.fr" type="email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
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

          <div className="text-left">
            <Button
              type="button"
              variant="link"
              className="p-0 h-auto font-normal text-sm text-primary"
              onClick={() => setForgotStep("forgot-email")}
            >
              Mot de passe oublié ?
            </Button>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Connexion en cours...
              </>
            ) : (
              "Se connecter"
            )}
          </Button>
        </form>
      </Form>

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
          Pas encore de compte ?{" "}
          <Link href="/signup" className="text-primary hover:underline">
            S'inscrire
          </Link>
        </p>
      </div>
    </div>
  );
}
