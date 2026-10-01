import { ContactForm } from "@/components/engagement-forms";
import { PageHeader } from "@/components/cards";

export const metadata = { title: "Contact Us" };

export default function ContactPage() {
  return (
    <div>
      <PageHeader kicker="Connect" title="Contact us" lede="Press, partnerships, and anything the directory should know about." />
      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <ContactForm />
      </div>
    </div>
  );
}
