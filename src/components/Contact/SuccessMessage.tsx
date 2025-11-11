import { CheckCircle } from "lucide-react";
import { Button } from "../ui/button";

interface SuccessMessageProps {
  onReset: () => void;
}

export default function SuccessMessage({ onReset }: SuccessMessageProps) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 md:p-8 text-center">
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className="rounded-full p-3" style={{ backgroundColor: "#FF3D3D" }}>
          <CheckCircle className="h-10 w-10 text-vert-petant" />
        </div>
        <h3 className="text-xl font-semibold">Message envoyé avec succès !</h3>
        <p className="text-gray-600 dark:text-gray-400 max-w-md">
          Merci de nous avoir contacté. Nous avons bien reçu votre message et
          nous vous répondrons dans les plus brefs délais.
        </p>
        <Button
          onClick={onReset}
          className="mt-4 bg-vert-petant hover:bg-vert-neutre text-black font-medium"
        >
          Envoyer un autre message
        </Button>
      </div>
    </div>
  );
}
