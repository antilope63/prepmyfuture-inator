"use client";

import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function ConstructionPage() {
  const router = useRouter();
  const pathname = usePathname();
  const routeName = pathname ? pathname.split("/").pop() : "cette page";

  return (
    <div className="flex flex-col items-center justify-center p-24 mt-36">
      <h1 className="text-4xl font-bold">Bientôt disponible</h1>
      <p className="text-xl my-4">Page {routeName}</p>
      <Button onClick={() => router.push("/")}>
        Retour à l'accueil
      </Button>
    </div>
  );
}
