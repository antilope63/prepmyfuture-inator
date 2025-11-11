import { CommandCard } from "@/components/Individuals/CommandCard";
import { colors } from "@/lib/colors";

export function CommandSection() {
  return (
    <section className="flex flex-col items-center justify-center w-full max-w-[900px] px-4 mb-10 sm:mb-20">
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold md:break-keep w-full mb-4 sm:mb-8 text-center sm:text-left">
        ProjetVoltaire-inator est une simple commande :
      </h2>
      <div className="flex flex-col sm:flex-row items-center justify-center space-y-6 sm:space-y-0 sm:space-x-10">
        <CommandCard command="CMD + E" OSpath="/OS/Apple.png" OSname="mac" />
        <div
          className="hidden sm:block h-[60px] bg-vertNeutre w-[4px] rounded-full"
          style={{ backgroundColor: colors.vertNeutre }}
        ></div>
        <div
          className="sm:hidden h-[4px] bg-vertNeutre w-[60px] rounded-full my-2"
          style={{ backgroundColor: colors.vertNeutre }}
        ></div>
        <CommandCard
          command="CTRL + X"
          OSpath="/OS/Windows.png"
          OSname="windows"
        />
      </div>
    </section>
  );
}
