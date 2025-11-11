"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const signInSchema = z.object({
  email: z.string().email("Adresse email invalide"),
  password: z.string().min(1, "Le mot de passe est requis"),
});

interface SignInFormProps {
  onForgotPasswordStateChange?: (inForgotPasswordFlow: boolean) => void;
}

export function SignInForm({ onForgotPasswordStateChange }: SignInFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    onForgotPasswordStateChange?.(false);
  }, [onForgotPasswordStateChange]);

  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof signInSchema>) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Identifiants invalides.");
      }

      if (result.access_token) {
        localStorage.setItem("authToken", result.access_token);
        document.cookie = `authToken=${result.access_token}; path=/; max-age=2592000`;
      }
      if (result.refresh_token) {
        localStorage.setItem("refreshToken", result.refresh_token);
      }

      localStorage.setItem("userEmail", result.user.email);
      localStorage.setItem("username", result.user.username || "");
      localStorage.setItem("profile_id", result.user.profile_id || "");
      localStorage.setItem(
        "stripe_customer_id",
        result.user.stripe_customer_id || ""
      );
      localStorage.setItem("userPhone", "null");
      localStorage.setItem("extension_id", "null");
      localStorage.setItem(
        "abonnement",
        JSON.stringify({
          type_contrat: result.user.plan_tier,
          date_debut: new Date().toISOString(),
          date_expiration: null,
          reccurence: "mensuel",
        })
      );

      toast.success("Connexion réussie !");
      router.push("/");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue lors de la connexion."
      );
    } finally {
      setIsLoading(false);
    }
  }

  const handleForgotPassword = () => {
    toast.info("La réinitialisation de mot de passe arrive bientôt.");
    onForgotPasswordStateChange?.(true);
  };

  return (
    <div className="space-y-6">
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
                      onClick={() => setShowPassword((prev) => !prev)}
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

          <div className="text-right">
            <button
              type="button"
              className="text-sm text-primary hover:underline"
              onClick={handleForgotPassword}
            >
              Mot de passe oublié ?
            </button>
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

      <div className="text-center text-sm text-muted-foreground">
        Pas de compte ?{" "}
        <Link href="/signup" className="text-primary hover:underline">
          Créer un compte
        </Link>
      </div>
    </div>
  );
}
