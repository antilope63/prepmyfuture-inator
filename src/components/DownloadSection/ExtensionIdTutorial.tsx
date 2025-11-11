"use client";

import React, { useState, useEffect } from "react";
import { StepSection } from "@/components/Individuals/StepSection";
import { CheckCircle, Loader2 } from "lucide-react";
import Tag from "@/components/Individuals/Tag";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { axiosInstance } from "@/lib/axios";
import { BrowserTabs } from "@/components/BrowserTabs/BrowserTabs";
import {
  LocateExtensionId,
  BrowserExtensionNavigation,
} from "@/components/BrowserTabs/BrowserTutorial";

interface ExtensionIdTutorialProps {
  hasPremiumSubscription?: boolean;
}

type BrowserType = "Chrome" | "Brave" | "Arc" | "Opera";

export default function ExtensionIdTutorial({
  hasPremiumSubscription = false,
}: ExtensionIdTutorialProps) {
  const [extensionId, setExtensionId] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasExtensionId, setHasExtensionId] = useState<boolean>(false);
  const [isUserLoggedIn, setIsUserLoggedIn] = useState<boolean>(false);
  const [activeBrowser, setActiveBrowser] = useState<BrowserType>("Chrome");

  useEffect(() => {
    // Récupérer l'extension ID du localStorage
    const storedExtensionId = localStorage.getItem("extension_id");
    if (storedExtensionId && storedExtensionId !== "null") {
      setExtensionId(storedExtensionId);
      setHasExtensionId(true);
    }

    // Vérifier si l'utilisateur est connecté
    const authToken = localStorage.getItem("authToken");
    setIsUserLoggedIn(!!authToken);
  }, []);

  const handleSaveExtensionId = async () => {
    // Vérifier que l'utilisateur est connecté
    if (!isUserLoggedIn) {
      toast.error(
        "Vous devez être connecté pour enregistrer votre ID d'extension."
      );
      return;
    }

    // Vérifier que l'extension ID est valide (format basique)
    if (!extensionId || extensionId.length < 20) {
      toast.error("L'ID d'extension ne semble pas valide");
      return;
    }

    setIsLoading(true);

    try {
      const userEmail = localStorage.getItem("userEmail");
      if (!userEmail) {
        toast.error("Vous devez être connecté pour effectuer cette action");
        setIsLoading(false);
        return;
      }

      // Mettre à jour l'extension ID
      const response = await axiosInstance.put(
        `/users?email=${userEmail}`,
        {
          extension_id: extensionId,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }
      );

      if (response.status === 200) {
        // Mettre à jour le localStorage
        localStorage.setItem("extension_id", extensionId);
        setHasExtensionId(true);
        toast.success("ID d'extension enregistré avec succès !");
      } else {
        throw new Error("Erreur lors de la mise à jour de l'ID d'extension");
      }
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Une erreur est survenue lors de l'enregistrement de l'ID");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTabChange = (index: number) => {
    const browsers: BrowserType[] = ["Chrome", "Brave", "Arc", "Opera"];
    setActiveBrowser(browsers[index]);
  };

  return (
    <div className="w-full max-w-[900px] my-8 sm:my-12 md:my-16 px-0">
      <div className="border-t-2 border-dashed border-gray-300 pt-8 sm:pt-12 mb-4 sm:mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center mb-4 sm:mb-6 gap-2 md:gap-0">
          <Tag
            text="PRO"
            backgroundColor="#BDED29"
            color="#000000"
            size="medium"
          />
          <h2 className="text-3xl md:text-4xl font-bold md:ml-3">
            Autorisation de votre ID d'extension
          </h2>
          {hasPremiumSubscription ? null : (
            <span className="text-sm text-gray-500 md:ml-2">(facultatif)</span>
          )}
        </div>

        {hasPremiumSubscription ? (
          <div className="bg-vert-clair p-4 md:p-6 rounded-lg mb-4 sm:mb-8">
            <div className="flex flex-col sm:flex-row items-start">
              {hasPremiumSubscription ? (
                <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-vert-petant mr-2 sm:mr-4 mt-1 flex-shrink-0 hidden md:block" />
              ) : null}
              <div>
                <h3 className="font-semibold text-base sm:text-lg mb-2">
                  Votre abonnement premium est actif !
                </h3>
                <p className="text-sm sm:text-base">
                  Pour utiliser les avantages de votre abonnement premium, la
                  configuration de cette partie est nécessaire.
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <h3 className="text-lg sm:text-xl font-semibold mb-4">
        Maintenant que l'extension est installée ...
      </h3>
      <StepSection showLastBar={false}>
        <BrowserTabs
          browsers={[
            {
              name: "Chrome",
              logo: "/Browser/Chrome.png",
              content: <BrowserExtensionNavigation browser="Chrome" />,
              width: 16,
              height: 16,
            },
            {
              name: "Brave",
              logo: "/Browser/Brave.png",
              content: <BrowserExtensionNavigation browser="Brave" />,
              width: 16,
              height: 16,
            },
            {
              name: "Arc",
              logo: "/Browser/Arc.png",
              content: <BrowserExtensionNavigation browser="Arc" />,
              width: 16,
              height: 16,
            },
            {
              name: "Opera",
              logo: "/Browser/Opera.png",
              content: <BrowserExtensionNavigation browser="Opera" />,
              width: 16,
              height: 16,
            },
          ]}
          onTabChange={handleTabChange}
        />
        <LocateExtensionId browser={activeBrowser} />
        <div>
          <h3 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
            {hasExtensionId
              ? "Votre ID d'extension"
              : "Autorisez votre ID d'extension"}
          </h3>
          <p className="mb-4 text-sm sm:text-base">
            {isUserLoggedIn
              ? hasExtensionId
                ? "Votre ID d'extension est déjà enregistré :"
                : "Copiez l'ID de l'extension et collez-le dans le champ ci-dessous."
              : "Vous devez être connecté pour enregistrer votre ID d'extension."}
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              type="text"
              value={extensionId}
              onChange={(e) => setExtensionId(e.target.value)}
              placeholder="ex: agdghilfterdboamghjamhnoldjmhg"
              disabled={hasExtensionId || !isUserLoggedIn}
              className={`${hasExtensionId ? "bg-gray-100" : ""} w-full`}
            />
            {!hasExtensionId && isUserLoggedIn && (
              <Button
                onClick={handleSaveExtensionId}
                disabled={
                  isLoading ||
                  extensionId.length < 32 ||
                  extensionId.length > 32 ||
                  !/^[a-z]+$/.test(extensionId)
                }
                className="bg-vert-petant text-black hover:bg-vert-neutre mt-2 sm:mt-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  "Enregistrer"
                )}
              </Button>
            )}
          </div>
          {hasExtensionId && (
            <p className="text-sm text-vert-petant mt-2">
              <CheckCircle className="h-4 w-4 inline mr-1" />
              ID d'extension correctement enregistré
            </p>
          )}
          {!isUserLoggedIn && (
            <p className="text-sm text-red-500 mt-2">
              Vous devez être connecté pour enregistrer votre ID d'extension.
            </p>
          )}
          <p className="text-sm mt-6 sm:mt-8">
            Vous pouvez modifier votre ID d'extension à tout moment dans votre
            profil.
          </p>
          <p className="text-sm">
            Si votre extension ne fonctionne plus alors que vous avez
            l'abonnement pro : pensez à vérifier votre ID d'extension.
          </p>
        </div>
        <div>
          <div className="flex flex-col md:flex-row items-start md:items-center gap-2">
            <Tag
              text="PRO"
              backgroundColor="#BDED29"
              color="#000000"
              size="small"
            />
            <h3 className="text-xl sm:text-2xl font-bold">
              Votre abonnement PRO est configuré ! 🎉
            </h3>
          </div>
          <p className="text-sm sm:text-base">
            Vous pouvez désormais utiliser l'extension au maximum de ses
            possibilités.
          </p>
          <p className="text-sm sm:text-base">
            En cas de problème, n'hésitez pas à nous contacter.
          </p>
        </div>
      </StepSection>
    </div>
  );
}
