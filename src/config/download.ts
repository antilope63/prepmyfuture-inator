interface ExtensionVersion {
  version: string;
  url: string;
  fileName: string;
}

export const downloadConfig: ExtensionVersion = {
  version: "2.0.0",
  url: "/extensions/projet-voltaire-inator.zip", // Le chemin vers votre zip dans le dossier public
  fileName: "projet-voltaire-inator.zip"
}; 