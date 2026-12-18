import { SectionIntro } from "@/components/ui/SectionIntro";
import { Card } from "@/components/ui/Card";
import { ServiceEnquiryForm } from "@/components/forms/ServiceEnquiryForm";

export const metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <div className="bg-white">
      <section className="bg-gradient-to-r from-[#fbe9e9] to-[#eef6ed] py-16">
        <div className="mx-auto max-w-4xl space-y-4 px-4 text-center">
          <p className="text-sm uppercase tracking-[0.4em] text-[var(--color-burgundy)]">
            Contact
          </p>
          <h1 className="text-4xl font-semibold text-slate-900">Let’s build together.</h1>
          <p className="text-base text-slate-600">
            Explore the example enquiry workflow using fictional contact details.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl gap-10 px-4 py-16 md:grid md:grid-cols-[1.2fr,1fr]">
        <div>
          <SectionIntro
            eyebrow="Business Enquiry"
            title="Send us a note"
            description="Try the sample service enquiry form."
            align="left"
          />
          <div className="mt-6">
            <ServiceEnquiryForm />
          </div>
        </div>
        <div className="mt-12 space-y-6 md:mt-0">
          <Card>
            <h3 className="text-xl font-semibold text-slate-900">Visit us</h3>
            <p className="mt-2 text-sm text-slate-600">Karimnagar, Telangana, India</p>
          </Card>
          <Card>
            <h3 className="text-xl font-semibold text-slate-900">Operating hours</h3>
            <p className="mt-2 text-sm text-slate-600">
              Monday – Saturday: 9:30 AM to 7:00 PM IST
              <br />
              Sunday: Command center support only
            </p>
            <p className="mt-4 text-sm text-slate-600">
              Staff parking and meeting rooms available. Please book 24 hours in advance for site
              reviews.
            </p>
          </Card>
          <Card>
            <h3 className="text-xl font-semibold text-slate-900">Demo contact channels</h3>
            <p className="mt-2 text-sm text-slate-600">This demonstration does not deliver messages or arrange visits.</p>
          </Card>
        </div>
      </section>
    </div>
  );
}
