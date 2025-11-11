import { redirect } from "next/navigation";

export default function PaymentSuccessPage() {
  // Rediriger directement vers la page de téléchargement avec le paramètre de succès
  redirect("/download?status=success");
}
