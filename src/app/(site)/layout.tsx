import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { JsonLd } from "@/components/site/JsonLd";
import { getSiteSettings, getSiteLogoPath } from "@/lib/site-data";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export async function generateMetadata(): Promise<Metadata> {
  const [settings, logoPath] = await Promise.all([getSiteSettings(), getSiteLogoPath()]);
  return {
    openGraph: {
      type: "website",
      locale: "es_CL",
      siteName: settings.orgName,
      ...(logoPath && { images: [{ url: logoPath }] }),
    },
    twitter: {
      card: "summary",
      ...(logoPath && { images: [logoPath] }),
    },
  };
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, logoPath] = await Promise.all([getSiteSettings(), getSiteLogoPath()]);

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: settings.orgName,
    legalName: settings.legalName,
    url: SITE_URL,
    ...(logoPath && { logo: logoPath }),
    description:
      "Fundación que acompaña a niños, niñas, adolescentes y familias neurodivergentes a través de terapias profesionales y acompañamiento integral.",
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: settings.comuna,
      addressRegion: settings.region,
      addressCountry: "CL",
    },
    telephone: settings.phone,
    ...(settings.email && { email: settings.email }),
    sameAs: [
      settings.instagram && `https://instagram.com/${settings.instagram}`,
      settings.facebook && `https://facebook.com/${settings.facebook}`,
      settings.linkedin && `https://linkedin.com/company/${settings.linkedin}`,
      settings.youtube && `https://youtube.com/${settings.youtube}`,
    ].filter(Boolean),
  };

  return (
    <>
      {GA_MEASUREMENT_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}');
            `}
          </Script>
        </>
      )}
      <JsonLd data={organizationJsonLd} />
      <Header orgName={settings.orgName} logoPath={logoPath} whatsapp={settings.whatsapp} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer
        orgName={settings.orgName}
        legalName={settings.legalName}
        slogan={settings.slogan}
        address={settings.address}
        comuna={settings.comuna}
        region={settings.region}
        phone={settings.phone}
        whatsapp={settings.whatsapp}
        email={settings.email}
        instagram={settings.instagram}
        facebook={settings.facebook}
        footerText={settings.footerText}
      />
      <WhatsAppButton whatsapp={settings.whatsapp} />
    </>
  );
}
