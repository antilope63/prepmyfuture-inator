"use client";

import Link from "next/link";
import { SignInForm } from "@/components/Auth/SignInForm";
import { Logo } from "@/components/Individuals/Logo";
import { useState } from "react";

export default function LoginPage() {
  const [inForgotPasswordFlow, setInForgotPasswordFlow] = useState(false);

  return (
    <div className="container relative h-screen flex-col items-center justify-center grid lg:max-w-none lg:grid-cols-2 lg:px-0">
      <Link
        href="/"
        className="absolute left-4 top-4 z-20 flex items-center md:left-8 md:top-8"
      >
        <Logo mode="logo" scale={0.3} className="mr-2 " />
        <span className="text-lg font-semibold lg:text-white">
          ProjetVoltaire-inator
        </span>
      </Link>

      <div className="relative hidden h-full flex-col bg-muted p-10 text-white lg:flex dark:border-r">
        <div className="absolute inset-0 bg-zinc-900" />
        <div className="relative z-20 mt-auto">
          <blockquote className="space-y-2">
            <p className="text-lg">
              Bienvenue ! Connectez-vous pour accéder à votre compte.
            </p>
          </blockquote>
        </div>
      </div>
      <div className="lg:p-8">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          {!inForgotPasswordFlow && (
            <div className="flex flex-col space-y-2 text-center">
              <h1 className="text-2xl font-semibold tracking-tight">
                Connexion
              </h1>
              <p className="text-sm text-muted-foreground">
                Connectez-vous à votre compte existant
              </p>
            </div>
          )}
          <SignInForm onForgotPasswordStateChange={setInForgotPasswordFlow} />
        </div>
      </div>
    </div>
  );
}
