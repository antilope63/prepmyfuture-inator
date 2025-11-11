"use client";

interface VideoSectionProps {
  videoPath: string;
  title?: string;
  subtitle?: string;
}

export function VideoSection({
  videoPath,
  title,
  subtitle,
}: VideoSectionProps) {
  return (
    <section className="w-full flex flex-col items-center">
      <div className="flex flex-col items-center">
        <h2 className=" w-full text-3xl font-bold mb-8">
          {title}
        </h2>

        <div className="relative w-full max-w-4xl mx-auto px-4">
          <video
            className="w-full rounded-lg shadow-lg z-10"
            autoPlay
            loop
            muted
            playsInline
            controls
          >
            <source src={videoPath} type="video/webm" />
            Votre navigateur ne supporte pas la lecture de vidéos.
          </video>
        </div>

        <h2 className="w-full text-3xl font-bold text-gray-900 mt-8 text-end">
          {subtitle}
        </h2>
      </div>
    </section>
  );
}
