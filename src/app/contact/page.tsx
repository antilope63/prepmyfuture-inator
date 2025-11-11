import ContactForm from "@/components/Contact/ContactForm";

export const metadata = {
  title: "Contact - ProjetVoltaire-inator",
  description:
    "Contactez-nous pour toute question ou suggestion concernant ProjetVoltaire-inator.",
};

export default function ContactPage() {
  return (
    <div className="container mt-24 py-12 px-4">
      <div className="max-w-[900px] mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center">Contactez-nous</h1>
        <p className="text-lg mb-8 text-center text-gray-700 dark:text-gray-300">
          Vous avez une question, une suggestion ou un problème ? N'hésitez pas
          à nous contacter en remplissant le formulaire ci-dessous.
        </p>
        <ContactForm />
      </div>
    </div>
  );
}
