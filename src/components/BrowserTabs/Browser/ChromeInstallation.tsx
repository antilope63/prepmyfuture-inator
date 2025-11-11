import { StepSection } from "@/components/Individuals/StepSection";
import Image from "next/image";
import { CopyText } from "@/components/ui/CopyText";

export function ChromeInstallation() {
  return (
    <section>
      <StepSection showLastBar={false}>
        <div>
          <h3 className="text-2xl font-bold flex items-center gap-2">
            Installation de l'extension sur{" "}
            <Image
              src="/Browser/Chrome.png"
              alt="Chrome"
              width={22}
              height={22}
              className="inline"
            />
            Chrome
          </h3>
          <p className="mb-4">Ouvrez Chrome et rendez-vous sur :</p>
          <CopyText text="chrome://extensions" />
          <p className="mt-8">Vous devriez voir une fenêtre comme celle-ci :</p>
          <Image
            src="/Browser/Tutorial/Chrome/TutorialChrome1.png"
            alt="Chrome"
            width={1000}
            height={1000}
          />
        </div>
        <div>
          <h3 className="text-2xl font-bold">Activez le mode développeur</h3>
          <p>
            Si ce n'est pas déjà le cas, activez le mode développeur en cliquant
            sur ON/OFF "Mode développeur" dans le coin supérieur droit (voir
            capture d'écran ci-dessous).
          </p>
          <Image
            src="/Browser/Tutorial/Chrome/TutorialChrome2.png"
            alt="Chrome"
            width={1000}
            height={1000}
          />
        </div>
        <div>
          <h3 className="text-2xl font-bold">
            Charger l'extension non empaquetée
          </h3>
          <p>
            Cliquez sur le bouton "Charger l'extension non empaquetée" qui vient
            de s'afficher et sélectionnez le dossier "projet-voltaire-inator".
          </p>
          <p className="text-sm text-zinc-500">
            (Pensez à dézipper le dossier depuis votre dossier de téléchargement
            sinon il n'apparaitra pas)
          </p>
          <Image
            src="/Browser/Tutorial/Chrome/TutorialChrome3.png"
            alt="Chrome"
            width={1000}
            height={1000}
          />
          <p>
            L'extension est maintenant chargée dans Chrome. Vous devriez la voir
            comme ici :
          </p>
          <Image
            src="/Browser/Tutorial/Chrome/TutorialChrome4.png"
            alt="Chrome"
            width={1000}
            height={1000}
          />
        </div>
        <div>
          <h3 className="text-2xl font-bold">
            Epinglez l'extension (optionnel)
          </h3>
          <p className="text-sm text-zinc-500">
            L'extension est déjà utilisable, mais pour l'avoir plus facilement
            accessible, vous pouvez l'épingler dans barre en haut.
          </p>
          <p className="mt-4">
            Accédez au menu des extensions illustré avec l'icône de puzzle en
            haut dans la barre de navigation. Puis cliquez sur l'icône de
            punaise.
          </p>
          <Image
            src="/Browser/Tutorial/Chrome/TutorialChrome5.png"
            alt="Chrome"
            width={1000}
            height={1000}
          />
        </div>
        <div>
          <h3 className="text-2xl font-bold">L'extension est prête ! 🎉</h3>
          <p>
            L'extension est désormais prête à être utilisée. Pour avoir plus de
            détail sur son utilisation, rendez vous sur la page d'acceuil.
          </p>
        </div>
      </StepSection>
    </section>
  );
}
