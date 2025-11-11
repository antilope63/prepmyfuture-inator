import { StepSection } from "@/components/Individuals/StepSection";
import Image from "next/image";
import { CopyText } from "@/components/ui/CopyText";
import { ImageViewer } from "@/components/Individuals/ImageViewer";
import { CommandCard } from "@/components/Individuals/CommandCard";
import { colors } from "@/lib/colors";

interface BrowserInstallationProps {
  browser?: "Chrome" | "Brave" | "Arc" | "Opera" | "Safari";
}

// Définir un type pour les images du tutoriel
interface TutorialImages {
  step1?: string;
  step2?: string;
  step3?: string;
  step4?: string;
  step5?: string;
}

// Définir un type pour la configuration du navigateur
interface BrowserConfig {
  logoPath: string;
  extensionUrl: string;
  tutorialImages: TutorialImages;
}

export function BrowserInstallation({
  browser = "Chrome",
}: BrowserInstallationProps) {
  // Configuration spécifique à chaque navigateur
  const browserConfig: Record<string, BrowserConfig> = {
    Chrome: {
      logoPath: "/Browser/Chrome.png",
      extensionUrl: "chrome://extensions",
      tutorialImages: {
        step1: "/Browser/Tutorial/Chrome/TutorialChrome1.png",
        step2: "/Browser/Tutorial/Chrome/TutorialChrome2.png",
        step3: "/Browser/Tutorial/Chrome/TutorialChrome3.png",
        step4: "/Browser/Tutorial/Chrome/TutorialChrome4.png",
        step5: "/Browser/Tutorial/Chrome/TutorialChrome5.png",
      },
    },
    Brave: {
      logoPath: "/Browser/Brave.png",
      extensionUrl: "brave://extensions",
      tutorialImages: {
        step1: "/Browser/Tutorial/Brave/TutorialBrave1.png",
        step2: "/Browser/Tutorial/Brave/TutorialBrave2.png",
        step3: "/Browser/Tutorial/Brave/TutorialBrave3.png",
        step4: "/Browser/Tutorial/Brave/TutorialBrave4.png",
        step5: "/Browser/Tutorial/Brave/TutorialBrave5.png",
      },
    },
    Arc: {
      logoPath: "/Browser/Arc.png",
      extensionUrl: "arc://extensions",
      tutorialImages: {
        step1: "/Browser/Tutorial/Arc/TutorialArc1.png",
        step2: "/Browser/Tutorial/Arc/TutorialArc2.png",
        step3: "/Browser/Tutorial/Arc/TutorialArc3.png",
        step4: "/Browser/Tutorial/Arc/TutorialArc4.png",
        step5: "/Browser/Tutorial/Arc/TutorialArc5.png",
      },
    },
    Opera: {
      logoPath: "/Browser/Opera.png",
      extensionUrl: "opera://extensions",
      tutorialImages: {
        step1: "/Browser/Tutorial/Opera/TutorialOpera1.png",
        step2: "/Browser/Tutorial/Opera/TutorialOpera2.png",
        step3: "/Browser/Tutorial/Opera/TutorialOpera3.png",
        step4: "/Browser/Tutorial/Opera/TutorialOpera4.png",
        step5: "/Browser/Tutorial/Opera/TutorialOpera5.png",
      },
    },
    Safari: {
      logoPath: "/Browser/Safari.png",
      extensionUrl: "",
      tutorialImages: {},
    },
  };

  // Utiliser la configuration du navigateur sélectionné
  const config = browserConfig[browser];

  // Cas spécial pour Safari
  if (browser === "Safari") {
    return (
      <section>
        <div>
          <h3 className="text-xl sm:text-2xl font-bold flex flex-wrap items-center gap-2 mb-4">
            Installation de l'extension sur{" "}
            <Image
              src={config.logoPath}
              alt="Safari"
              width={22}
              height={22}
              className="inline"
            />
            Safari
          </h3>
          <p className="text-base sm:text-lg text-gray-800 mb-4">
            L'installation de l'extension <strong>ProjetVoltaire-inator</strong>{" "}
            est possible sur <strong>Safari</strong>, mais elle est pour le
            moment <strong>fortement déconseillée</strong>.
          </p>

          <p className="text-base sm:text-lg text-gray-800 mb-4">
            Son installation nécessite d'activer certaines{" "}
            <strong>options de développement</strong> dans Safari, qui, si elles
            ne sont pas <strong>maîtrisées</strong>, peuvent causer des{" "}
            <strong>problèmes</strong> sur votre ordinateur, ainsi que
            l'utilisation d'<strong>outils tiers</strong> tels que{" "}
            <strong>Xcode</strong>.
          </p>

          <h4 className="font-semibold">NOTE :</h4>
          <div className="text-base sm:text-lg text-gray-800 mb-4 inline-flex flex-wrap items-center gap-1">
            Je vous conseille d'installer l'extension sur{" "}
            <div className="inline-flex items-center gap-1">
              <Image
                src="/Browser/Brave.png"
                alt="Brave"
                width={18}
                height={18}
                className="inline"
              />
              <strong>Brave</strong>
            </div>
            , où l'installation sera
            <strong> facile</strong>, <strong>sécurisée</strong> et votre
            <strong> vie privée</strong> respectée.
          </div>
        </div>
      </section>
    );
  }

  // Pour les autres navigateurs
  return (
    <section>
      <StepSection showLastBar={false}>
        <div className="pl-1">
          <h3 className="text-xl sm:text-2xl font-bold flex flex-wrap items-center gap-2 mb-4">
            Installation de l'extension sur{" "}
            <Image
              src={config.logoPath}
              alt={browser}
              width={22}
              height={22}
              className="inline"
            />
            {browser}
          </h3>
          <p className="text-base sm:text-lg mb-4">
            Ouvrez {browser} et rendez-vous sur :
          </p>
          <CopyText text={config.extensionUrl} />
          <p className="text-base sm:text-lg mt-6 sm:mt-8">
            Vous devriez voir une fenêtre comme celle-ci :
          </p>
          {config.tutorialImages.step1 && (
            <div className="mt-2 sm:mt-4">
              <ImageViewer
                src={config.tutorialImages.step1}
                alt={`${browser} étape 1`}
                width={1000}
                height={1000}
              />
            </div>
          )}
        </div>
        <div className="pl-1">
          <h3 className="text-xl sm:text-2xl font-bold">
            Activez le mode développeur
          </h3>
          <p className="text-base sm:text-lg">
            Si ce n'est pas déjà le cas, activez le mode développeur en cliquant
            sur ON/OFF "Mode développeur" dans le coin supérieur droit (voir
            capture d'écran ci-dessous).
          </p>
          {config.tutorialImages.step2 && (
            <div className="mt-2 sm:mt-4">
              <ImageViewer
                src={config.tutorialImages.step2}
                alt={`${browser} étape 2`}
                width={1000}
                height={1000}
              />
            </div>
          )}
        </div>
        <div className="pl-1">
          <h3 className="text-xl sm:text-2xl font-bold mb-2">
            Charger l'extension non empaquetée
          </h3>
          <p className="text-base sm:text-lg mb-2">
            <strong>Dézipper</strong> le dossier depuis votre dossier de
            téléchargement.{" "}
          </p>
          <p className="text-base sm:text-lg">
            Cliquez sur le bouton{" "}
            <strong>"Charger l'extension non empaquetée"</strong> qui vient de
            s'afficher et sélectionnez le dossier "projet-voltaire-inator".
          </p>
          {config.tutorialImages.step3 && (
            <div className="mt-2 sm:mt-4">
              <ImageViewer
                src={config.tutorialImages.step3}
                alt={`${browser} étape 3`}
                width={1000}
                height={1000}
              />
            </div>
          )}
          <p className="text-base sm:text-lg mt-4">
            L'extension est maintenant chargée dans {browser}. Vous devriez la
            voir comme ici :
          </p>
          {config.tutorialImages.step4 && (
            <div className="mt-2 sm:mt-4">
              <ImageViewer
                src={config.tutorialImages.step4}
                alt={`${browser} étape 4`}
                width={1000}
                height={1000}
              />
            </div>
          )}
        </div>
        <div className="pl-1">
          <h3 className="text-xl sm:text-2xl font-bold">
            Epinglez l'extension (optionnel)
          </h3>
          <p className="text-xs sm:text-sm text-zinc-500">
            L'extension est déjà utilisable, mais pour l'avoir plus facilement
            accessible, vous pouvez l'épingler dans barre en haut.
          </p>
          <p className="text-base sm:text-lg mt-4">
            Accédez au menu des extensions illustré avec l'icône de puzzle en
            haut dans la barre de navigation. Puis cliquez sur l'icône de
            punaise.
          </p>
          {config.tutorialImages.step5 && (
            <div className="mt-2 sm:mt-4">
              <ImageViewer
                src={config.tutorialImages.step5}
                alt={`${browser} étape 5`}
                width={1000}
                height={1000}
              />
            </div>
          )}
        </div>
        <div className="pl-1">
          <h3 className="text-xl sm:text-2xl font-bold">
            L'extension est prête ! 🎉
          </h3>
          <p className="text-base sm:text-lg mb-4">
            L'extension est désormais prête à être utilisée. Pour avoir plus de
            détail sur son utilisation, rendez vous sur la page d'acceuil.
          </p>
          <p className="text-base sm:text-lg font-bold">
            Rappel de la commande pour activer l'extension :
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-6 sm:space-y-0 sm:space-x-10">
            <CommandCard
              command="CMD + E"
              OSpath="/OS/Apple.png"
              OSname="mac"
            />
            <div
              className="hidden sm:block h-[60px] bg-vertNeutre w-[4px] rounded-full"
              style={{ backgroundColor: colors.vertNeutre }}
            ></div>
            <div
              className="sm:hidden h-[4px] bg-vertNeutre w-[60px] rounded-full my-2"
              style={{ backgroundColor: colors.vertNeutre }}
            ></div>
            <CommandCard
              command="CTRL + X"
              OSpath="/OS/Windows.png"
              OSname="windows"
            />
          </div>
        </div>
      </StepSection>
    </section>
  );
}
