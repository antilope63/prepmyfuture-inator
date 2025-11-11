import { ReactNode } from "react";

interface LegalCardProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export function LegalCard({
  title,
  children,
  className = "",
}: LegalCardProps) {
  return (
    <section
      className={`bg-white p-6 rounded-lg shadow-sm border border-gray-100 ${className}`}
    >
      <h2 className="text-xl font-semibold mb-4 text-gray-800">{title}</h2>
      <div className="text-gray-700 space-y-2">{children}</div>
    </section>
  );
}
