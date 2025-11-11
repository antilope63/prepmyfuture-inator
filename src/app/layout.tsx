import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthContext";
import { LayoutWrapper } from "@/components/Auth/LayoutWrapper";
import MaintenancePage from "@/components/Maintenance/MaintenancePage";
import { MAINTENANCE_ENABLED } from "../config/maintenance-flag";

export const metadata: Metadata = {
  title: "ProjetVoltaire-inator",
  description:
    "Améliorez votre français avec une extension qui vous aide à corriger vos fautes sur le Projet Voltaire",
  openGraph: {
    title: "ProjetVoltaire-inator",
    description:
      "Améliorez votre français avec une extension qui vous aide à corriger vos fautes sur le Projet Voltaire",
    images: [
      {
        url: "/Logo/CommandLogo.png",
        width: 800,
        height: 800,
        alt: "ProjetVoltaire-inator Logo",
      },
    ],
    type: "website",
    locale: "fr_FR",
    siteName: "ProjetVoltaire-inator",
  },
  twitter: {
    card: "summary_large_image",
    title: "ProjetVoltaire-inator",
    description:
      "Améliorez votre français avec une extension qui vous aide à corriger vos fautes sur le Projet Voltaire",
    images: ["/Logo/CommandLogo.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1"
        />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="format-detection" content="telephone=no" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `
          body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          }
        `,
          }}
        />
      </head>
      <body>
        <AuthProvider>
          <LayoutWrapper>
            {MAINTENANCE_ENABLED ? <MaintenancePage /> : children}
          </LayoutWrapper>
          <Toaster position="bottom-right" />
        </AuthProvider>
      </body>
    </html>
  );
}
