import { pageMetadata } from "@/lib/site-content";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import { siteConfig } from "@/config/site";

export async function generateMetadata() {
  return pageMetadata("privacy-policy");
}

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "Who we are",
    body: (
      <p>
        This website is run by {siteConfig.name}, {siteConfig.address}, Nepal. You can reach us at{" "}
        <a href={`mailto:${siteConfig.email}`} className="font-semibold text-navy-600 underline">
          {siteConfig.email}
        </a>{" "}
        or {siteConfig.phone}.
      </p>
    ),
  },
  {
    title: "Information we collect",
    body: (
      <ul className="list-disc space-y-2 pl-6">
        <li>
          <strong>Enquiries.</strong> When you use a quote or contact form we collect your name, email address, phone number (optional), the
          service and project type you pick, and the project details you write.
        </li>
        <li>
          <strong>Accounts.</strong> If you create an account we store your name, email address and a securely hashed password. We never store
          your password in readable form.
        </li>
        <li>
          <strong>Calculators.</strong> The EMI and cost calculators run in your browser. The figures you enter are not sent to us.
        </li>
      </ul>
    ),
  },
  {
    title: "How we use it",
    body: (
      <ul className="list-disc space-y-2 pl-6">
        <li>To reply to your enquiry and prepare a quote, normally within 24 hours.</li>
        <li>To send a confirmation email to you and a notification to our team when you submit a form.</li>
        <li>To keep your account secure and let you sign in, reset a password or update your details.</li>
      </ul>
    ),
  },
  {
    title: "Cookies",
    body: (
      <p>
        When you sign in we set one essential cookie that keeps you signed in. It is only used for your session, cannot be read by scripts on the
        page, and is removed when you sign out or it expires. We do not use it to track you.
      </p>
    ),
  },
  {
    title: "Who we share it with",
    body: (
      <p>
        We do not sell your information. We use an email delivery service to send the messages described above, and it only receives the
        addresses and content needed to deliver them. We may also disclose information if the law requires us to.
      </p>
    ),
  },
  {
    title: "How long we keep it",
    body: (
      <p>
        We keep enquiries for as long as they are needed to follow up on your project and for our business records. You can ask us to delete
        your enquiry or your account at any time.
      </p>
    ),
  },
  {
    title: "Your choices",
    body: (
      <p>
        You can ask to see, correct or delete the information we hold about you, or withdraw your consent to be contacted, by emailing{" "}
        <a href={`mailto:${siteConfig.email}`} className="font-semibold text-navy-600 underline">
          {siteConfig.email}
        </a>
        .
      </p>
    ),
  },
  {
    title: "Changes to this policy",
    body: <p>If we change how we handle information, we will update this page and the date below.</p>,
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHeader title="Privacy Policy" />
      <section className="bg-white py-14 lg:py-20">
        <Container>
          <div className="mx-auto max-w-3xl">
            <p className="mb-10 text-lg leading-relaxed text-slate-700">
              Your privacy matters to us. This page explains what information we collect through this website, why we collect it and the choices
              you have.
            </p>
            <div className="space-y-9">
              {sections.map((section, index) => (
                <section key={section.title}>
                  <h2 className="mb-3 font-heading text-2xl font-bold text-navy-900">
                    {index + 1}. {section.title}
                  </h2>
                  <div className="space-y-3 text-[17px] leading-relaxed text-slate-700">{section.body}</div>
                </section>
              ))}
            </div>
            <p className="mt-12 border-t border-slate-200 pt-6 text-sm text-slate-500">Last updated: December 2026</p>
          </div>
        </Container>
      </section>
    </>
  );
}
