"use client";

import { LegalCard } from "@/components/ui/LegalCard";

export default function MentionsLegales() {
  return (
    <div className="max-w-[900px] mx-auto px-4 py-24">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-gray-800">
          Mentions Légales
        </h1>
        <div className="h-1 w-20 bg-vert-petant mb-6"></div>
      </div>

      <div className="space-y-6 text-gray-700">
        <LegalCard title="Limitation de responsabilité">
          <p>
            ProjetVoltaire-inator est un outil non-officiel qui n&apos;est en
            aucun cas affilié ou approuvé par Projet Voltaire ou Woonoz. Son
            utilisation doit se limiter strictement à des fins
            d&apos;apprentissage et d&apos;entraînement personnel.
          </p>
          <p className="mt-2">
            Le créateur de ProjetVoltaire-inator ne pourra être tenu responsable
            des dommages directs ou indirects résultant de l&apos;utilisation du
            site ou de l&apos;extension ProjetVoltaire-inator. Cette extension a
            été conçue uniquement dans le but d&apos;aider les étudiants à
            s&apos;entraîner et à progresser dans leurs exercices Projet
            Voltaire.
          </p>
          <p className="mt-2">
            Toute utilisation de l&apos;extension à des fins de triche lors
            d&apos;un test ou d&apos;un examen officiel est strictement
            interdite et relève de la seule responsabilité de
            l&apos;utilisateur. Le créateur de ProjetVoltaire-inator décline
            toute responsabilité quant à un usage détourné de l&apos;outil,
            contraire à l&apos;objectif pédagogique initial.
          </p>
        </LegalCard>

        <LegalCard title="Gestion des paiements et abonnements">
          <p>
            Les paiements et abonnements liés à l&apos;utilisation de
            l&apos;extension ProjetVoltaire-inator sont gérés par Stripe, une
            plateforme sécurisée de traitement des paiements en ligne.
          </p>
          <p>
            En souscrivant à nos services, vous acceptez que vos informations de
            paiement soient traitées conformément aux conditions générales
            d&apos;utilisation de Stripe. Pour plus de détails, veuillez
            consulter la page dédiée aux services de facturation de Stripe :{" "}
            <a
              className="text-vert-petant after:content-['_↗']"
              href="https://stripe.com/fr/privacy"
            >
              stripe.com
            </a>
          </p>
        </LegalCard>

        <LegalCard title="Protection des données personnelles">
          <p>
            ProjetVoltaire-inator n'exploite aucune donnée personnelle des
            utilisateurs au-delà de ce qui est strictement nécessaire au bon
            fonctionnement du site et de l'extension. Toutes les données
            collectées sont stockées de manière sécurisée dans une base de
            données dont seul le créateur de ProjetVoltaire-inator a l'accès.
          </p>
          <p>
            Conformément à la loi Informatique et Libertés du 6 janvier 1978
            modifiée et au Règlement Général sur la Protection des Données
            (RGPD), vous disposez d'un droit d'accès, de rectification,
            d'effacement, de limitation, d'opposition et de portabilité des
            données vous concernant.
          </p>
          <p className="mt-2">
            Attention, certaines données sont essentielles pour que
            ProjetVoltaire-inator fonctionne. Toutes suppression de certaines de
            ces données entrainera la suppression du compte
            ProjetVoltaire-inator ainsi que l'accès à certaines fonctionnalités
            de l'extension.
          </p>
        </LegalCard>

        <LegalCard title="Cookies">
          <p>
            Le site ProjetVoltaire-inator n&apos;utilise aucun cookies. En
            naviguant sur ce site, aucun cookie n&apos;est utilisé ou
            enregistré.
          </p>
        </LegalCard>

        <LegalCard title="Contact">
          <p>
            Pour toute question concernant le site ou l&apos;extension
            ProjetVoltaire-inator, vous pouvez nous contacter à l&apos;adresse
            email suivante : contact@projetvoltaire-inator.fr.
          </p>
        </LegalCard>
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm text-gray-500">
          Dernière mise à jour : 10 mars 2025
          {/* Dernière mise à jour :{" "} */}
          {/* {new Date().toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })} */}
        </p>
      </div>
    </div>
  );
}
