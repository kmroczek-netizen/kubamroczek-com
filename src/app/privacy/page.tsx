import type { Metadata } from "next";
import { site } from "@/content/site";
import { Section } from "@/components/Container";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How kubamroczek.com handles your data: cookieless analytics, no cookies, no forms.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <Section>
      <p className="label-mono mb-6 text-graphite">DOC / PRIVACY</p>
      <h1 className="display mb-10 text-[clamp(2.5rem,6vw,5rem)]">Privacy</h1>
      <div className="measure space-y-6 text-lg text-graphite">
        <p>
          This site uses Vercel Web Analytics to count page views. It is cookieless and does not track you as an individual or follow you across other
          sites.
        </p>
        <p>The site sets no cookies and has no forms, so it never asks you for personal information.</p>
        <p>
          Questions? Email{" "}
          <a href={`mailto:${site.email}`} className="text-ink underline decoration-1 underline-offset-4 transition-colors duration-150 hover:text-layout-blue">
            {site.email}
          </a>
          .
        </p>
      </div>
    </Section>
  );
}
