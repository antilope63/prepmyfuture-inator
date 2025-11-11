import { Wrench, Download, CreditCard, LogIn } from "lucide-react";
import { Logo } from "@/components/Individuals/Logo";

export default function MaintenancePage() {
  return (
    <section className="min-h-screen w-full bg-gray-50 px-4 pt-24 pb-16">
      <div className="mx-auto w-full max-w-[900px]">
        <div className="flex flex-col items-center">
          <Logo mode="button" scale={0.7} borderRadius={7} />
          <div className="mt-4 flex items-center justify-center gap-2">
            <Wrench className="h-7 w-7 text-vert-petant" />
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">
              Maintenance en cours
            </h1>
          </div>
          <p className="mt-3 text-base sm:text-lg text-gray-700 text-center">
            Notre extension est temporairement indisponible. Le téléchargement,
            le paiement et certaines fonctionnalités sont désactivés pour le
            moment.
          </p>
        </div>

        <div className="mt-8">
          <div className="rounded-2xl border bg-white shadow-sm p-5 sm:p-6">
            <h3 className="text-base sm:text-lg font-semibold mb-3">
              Ce qui est temporairement désactivé
            </h3>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-center gap-3">
                <Wrench className="h-5 w-5 text-vert-petant" />
                <span>Extension ProjetVoltaire-inator</span>
              </li>
              <li className="flex items-center gap-3">
                <Download className="h-5 w-5 text-vert-petant" />
                <span>Téléchargement de l'extension</span>
              </li>
              <li className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-vert-petant" />
                <span>Paiement / Abonnements</span>
              </li>
              <li className="flex items-center gap-3">
                <LogIn className="h-5 w-5 text-vert-petant" />
                <span>Connexion à votre compte ProjetVoltaire-inator</span>
              </li>
            </ul>
          </div>
          <p className="mt-4 text-center text-sm text-gray-700">
            Pour toute question, vous pouvez nous écrire à{" "}
            <a
              href="mailto:contact@projet-voltaire-inator.fr"
              className="text-vert-petant underline"
            >
              contact@projet-voltaire-inator.fr
            </a>
            .
          </p>
        </div>

        <div className="mt-10 text-center text-xs text-gray-500">
          Merci pour votre patience. Nous remettons tout en ordre au plus vite.
        </div>
      </div>
    </section>
  );
}
