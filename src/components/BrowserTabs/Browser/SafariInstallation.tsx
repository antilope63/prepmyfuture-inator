import Image from "next/image";

export function SafariInstallation() {
  return (
    <section>
      <div>
        <h3 className="text-2xl font-bold flex items-center gap-2">
          Installation de l'extension sur{" "}
          <Image
            src="/Browser/Safari.png"
            alt="Safari"
            width={22}
            height={22}
            className="inline"
          />
          Safari
        </h3>
        <p className="text-gray-800 mb-4">
          L'installation de l'extension <strong>ProjetVoltaire-inator</strong>{" "}
          est possible sur <strong>Safari</strong>, mais elle est pour le moment{" "}
          <strong>fortement déconseillée</strong>.
        </p>

        <p className="text-gray-800 mb-4">
          Son installation nécessite d'activer certaines{" "}
          <strong>options de développement</strong> dans Safari, qui, si elles
          ne sont pas <strong>maîtrisées</strong>, peuvent causer des{" "}
          <strong>problèmes</strong> sur votre ordinateur, ainsi que
          l'utilisation d'<strong>outils tiers</strong> tels que{" "}
          <strong>Xcode</strong>.
        </p>

        <h4 className="font-semibold">NOTE :</h4>
        <div className="text-gray-800 mb-4 inline-flex items-center gap-1">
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
