"use client";

import { VideoSection } from "@/components/Individuals/VideoCard";
import { StepSection } from "@/components/Individuals/StepSection";
import { ActionIcon } from "@/components/Individuals/ActionIcon";
import { ElementHighlight } from "@/components/Individuals/ElementHighlight";
import { ImageViewer } from "@/components/Individuals/ImageViewer";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Tag from "@/components/Individuals/Tag";
import Image from "next/image";

export function TutorialSection() {
  return (
    <section className="flex flex-col items-center justify-center w-full max-w-[900px] px-4 mb-12 sm:mb-24">
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold w-full mb-4 sm:mb-8 text-center sm:text-left">
        Comment ça marche ?
      </h2>
      <StepSection>
        <div className="pl-1">
          <div className="flex items-center space-x-2">
            <h3 className="text-xl sm:text-2xl font-bold">
              Rends-toi sur un niveau Projet Voltaire
            </h3>
            <ActionIcon
              type="link"
              url="https://apprentissage.appli3.projet-voltaire.fr/niveaux"
            />
          </div>
          <ImageViewer
            src="/ScreenBrave/Niveau1Voltaire.png"
            alt="projet voltaire"
            width={1920}
            height={1080}
            className="w-full h-auto rounded-lg mt-2"
          />
        </div>
        <div className="pl-1">
          <div className="flex items-center space-x-2">
            <h3 className="text-xl sm:text-2xl font-bold">
              Active l&apos;extension avec la commande
            </h3>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Image
                    src="/mac_command.svg"
                    alt="commande"
                    width={20}
                    height={20}
                    className="fill-zinc-300"
                  />
                </TooltipTrigger>
                <TooltipContent>
                  <p>CMD + E pour Mac</p>
                  <p>CTRL + X pour Windows</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <p className="text-base sm:text-lg">
            Avec l&apos;abonnement gratuit, le mot potentiellement erroné est
            mis en évidence en jaune. Cela signifie que si la phrase contient
            une faute, alors il y a de grandes chances que cette dernière soit
            ici.
          </p>
          <ImageViewer
            src="/ScreenBrave/HighlightJaune.png"
            alt="extension brave"
            width={1920}
            height={1080}
            className="w-full h-auto rounded-lg mt-2"
          />
        </div>
        <div className="pl-1">
          <h3 className="text-xl sm:text-2xl font-bold flex flex-wrap items-center gap-2">
            <div className="hidden md:block">
              <Tag text="Pro" size="small" />
            </div>
            <p>Automatiquement avec l&apos;abonnement pro ...</p>
          </h3>
          <h4 className="text-lg sm:text-xl font-bold mt-4 sm:mt-6 flex flex-wrap items-center gap-2">
            <Tag text="Pro" size="small" />
            Phrase avec une faute :
          </h4>
          <p className="text-base sm:text-lg">
            Si il y a une faute dans la phrase, alors l&apos;extention va mettre
            en évidence la faute connue en
          </p>
          <div className="flex flex-wrap">
            <ElementHighlight
              content="rouge"
              className="text-base sm:text-lg mx-2"
              size="small"
              duration={0.1}
              delay={0.2}
            />
          </div>
          <ImageViewer
            src="/ScreenBrave/HighlightRouge.png"
            alt="extension brave"
            width={1920}
            height={1080}
            className="w-full h-auto rounded-lg mt-2"
          />
          <h4 className="text-lg sm:text-xl font-bold mt-4 flex flex-wrap items-center gap-2">
            <Tag text="Pro" size="small" />
            Phrase juste :
          </h4>
          <div className="flex flex-wrap">
            <p className="text-base sm:text-lg">Si la phrase est</p>
            <ElementHighlight
              content="juste,"
              className="text-base sm:text-lg mx-2"
              size="small"
              duration={0.1}
              delay={0.2}
            />
            <p className="text-base sm:text-lg">
              l&apos;extention va mettre en évidence la phrase en vert et il
              faudra alors cliquer sur
            </p>
          </div>
          <div className="flex flex-wrap">
            <p className="text-base sm:text-lg">sur le bouton en dessous</p>
            <ElementHighlight
              content="«il n'y a pas de faute»"
              className="text-base sm:text-lg mx-2"
              size="small"
              delay={0.3}
              duration={0.4}
            />
          </div>
          <ImageViewer
            src="/ScreenBrave/HighlightVert.png"
            alt="extension brave"
            width={1920}
            height={1080}
            className="w-full h-auto rounded-lg mt-2"
          />
        </div>
        <div className="flex flex-col pl-1">
          <p className="text-2xl sm:text-4xl font-bold">Et voilà ! 🎉</p>
          <h3 className="text-xl sm:text-2xl font-bold mt-1">
            L&apos;extention en action
          </h3>
          <VideoSection videoPath="/Videos/video_cas_erreur.webm" />
        </div>
      </StepSection>
    </section>
  );
}
