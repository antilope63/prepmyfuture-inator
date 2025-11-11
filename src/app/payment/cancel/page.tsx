import { redirect } from "next/navigation";

export default function PaymentCancelPage() {
  // Rediriger vers la page d'accueil avec le paramètre d'annulation
  redirect("/?status=cancel");
}
