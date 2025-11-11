"use client";

import Link from "next/link";
import { ActionIcon } from "./Individuals/ActionIcon";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full py-6 bg-white border-t">
      <div className="max-w-[900px] mx-auto px-4">
        {/* Avertissement */}
        <div className="text-center mb-6">
          <p className="text-sm text-gray-600">
            Cette extension n&apos;est en aucun cas affiliée ou approuvée par
            Projet Voltaire ou Woonoz.
          </p>
          <div className="flex items-center justify-center space-x-2 mt-2">
            <p className="text-sm text-gray-600">
              Lien vers le site officiel de Projet Voltaire
            </p>
            <ActionIcon type="link" url="https://www.projet-voltaire.fr/" />
          </div>
        </div>

        {/* Séparateur */}
        <div className="border-t border-gray-100 my-4"></div>

        {/* Copyright et liens */}
        <div className="flex flex-col sm:flex-row justify-between items-center text-xs text-gray-500">
          <p>© {currentYear} ProjetVoltaire-inator</p>

          <div className="mt-2 sm:mt-0">
            <Link
              href="/mentions-legales"
              className="text-gray-500 hover:text-vert-petant transition-colors"
            >
              Mentions légales
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
