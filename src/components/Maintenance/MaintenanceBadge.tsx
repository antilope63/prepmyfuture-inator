"use client";

export function MaintenanceBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full text-xs font-medium text-gray-800 ${className}`}
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full rounded-full bg-vert-petant softPulse" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-vert-petant" />
      </span>
      Maintenance
      <style jsx>{`
        .softPulse {
          animation: softPulse 2.6s ease-in-out infinite;
          opacity: 0.35;
        }
        @keyframes softPulse {
          0% {
            transform: scale(1);
            opacity: 0.28;
          }
          50% {
            transform: scale(1.7);
            opacity: 0.1;
          }
          100% {
            transform: scale(1);
            opacity: 0.28;
          }
        }
      `}</style>
    </span>
  );
}
