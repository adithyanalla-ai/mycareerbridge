import { getSiteUrl, siteConfig } from "@/config/site";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ServiceOverview from "@/components/ServiceOverview";
import JobSearch from "@/components/JobSearch";
import Eligibility from "@/components/Eligibility";
import HowItWorks from "@/components/HowItWorks";
import ServiceTransparency from "@/components/ServiceTransparency";
import CorporateCareers from "@/components/CorporateCareers";
import FAQ from "@/components/FAQ";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";
import MobileCTA from "@/components/MobileCTA";

export default function HomePage() {
  const url = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    slogan: siteConfig.tagline,
    url,
    logo: `${url}/brand/mycareerbridge-logo.png`,
    email: siteConfig.contact.email,
    sameAs: [siteConfig.contact.instagramUrl],
    description: siteConfig.seo.description,
    areaServed: [
      { "@type": "State", name: "Telangana" },
      { "@type": "State", name: "Andhra Pradesh" },
    ],
  };

  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <ServiceOverview />
        <JobSearch />
        <Eligibility />
        <HowItWorks />
        <ServiceTransparency />
        <CorporateCareers />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
      <MobileCTA />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
