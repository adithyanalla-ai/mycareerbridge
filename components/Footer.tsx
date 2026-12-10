import { Instagram, Mail } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import Logo from "@/components/Logo";
import CurrentYear from "@/components/CurrentYear";

export default function Footer({ minimal = false }: { minimal?: boolean }) {
  const c = siteConfig.contact;
  const b = siteConfig.business;
  const sectionHref = (hash: string) => (minimal ? `/${hash}` : hash);

  return (
    <footer id="site-footer" className="bg-navy text-white">
      <div className="container grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-5">
          <Link href="/" aria-label="MyCareerBridge — home" className="inline-block rounded-2xl bg-ivory px-5 py-4">
            <Logo height={40} className="h-9 w-auto" />
          </Link>
          <p className="mt-6 text-xl font-medium tracking-tight text-white">{siteConfig.tagline}</p>
          <p className="mt-3 max-w-sm text-[0.9375rem] leading-relaxed text-white/65">
            Paid MNC placement assistance. Fees and terms are shared in writing before registration or payment. Employment
            is not guaranteed.
          </p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-[1fr_1fr_1.5fr] lg:col-span-7">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/50">Explore</h2>
            <ul className="mt-2 space-y-0 text-[0.9375rem] lg:mt-4 lg:space-y-3">
              <li><a className="inline-flex min-h-[44px] min-w-[44px] items-center text-white/80 hover:text-white lg:min-h-0 lg:min-w-0" href={sectionHref("#how-it-works")}>How It Works</a></li>
              <li><a className="inline-flex min-h-[44px] min-w-[44px] items-center text-white/80 hover:text-white lg:min-h-0 lg:min-w-0" href={sectionHref("#eligibility")}>Eligibility</a></li>
              <li><a className="inline-flex min-h-[44px] min-w-[44px] items-center text-white/80 hover:text-white lg:min-h-0 lg:min-w-0" href={sectionHref("#faq")}>FAQs</a></li>
            </ul>
          </div>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/50">Policies</h2>
            <ul className="mt-2 space-y-0 text-[0.9375rem] lg:mt-4 lg:space-y-3">
              <li><Link className="inline-flex min-h-[44px] min-w-[44px] items-center text-white/80 hover:text-white lg:min-h-0 lg:min-w-0" href="/privacy-policy">Privacy Policy</Link></li>
              <li><Link className="inline-flex min-h-[44px] min-w-[44px] items-center text-white/80 hover:text-white lg:min-h-0 lg:min-w-0" href="/terms-and-conditions">Terms and Conditions</Link></li>
              <li><Link className="inline-flex min-h-[44px] min-w-[44px] items-center text-white/80 hover:text-white lg:min-h-0 lg:min-w-0" href="/refund-policy">Refund Policy</Link></li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/50">Contact</h2>
            <ul className="mt-2 space-y-0 text-[0.9375rem] lg:mt-4 lg:space-y-3">
              <li>
                <a className="inline-flex min-h-[44px] min-w-[44px] items-center gap-2 break-words text-white/80 hover:text-white lg:min-h-0 lg:min-w-0" href={`mailto:${c.email}`}>
                  <Mail aria-hidden className="h-4 w-4 shrink-0 text-[#5FD3C7]" />
                  {c.email}
                </a>
              </li>
              <li>
                <a className="inline-flex min-h-[44px] min-w-[44px] items-center gap-2 text-white/80 hover:text-white lg:min-h-0 lg:min-w-0" href={c.instagramUrl} target="_blank" rel="noopener noreferrer">
                  <Instagram aria-hidden className="h-4 w-4 shrink-0 text-[#5FD3C7]" />
                  {c.instagramHandle}
                </a>
              </li>
              {c.phone && <li className="flex min-h-[44px] items-center text-white/80 lg:min-h-0 lg:min-w-0">{c.phone}</li>}
            </ul>
          </div>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-3 py-6 text-[0.8125rem] text-white/55 lg:flex-row lg:items-start lg:justify-between">
          <p>
            © <CurrentYear /> {b.legalName ?? siteConfig.name}. All rights reserved.
            {b.registration && <span className="block sm:inline sm:pl-2">{b.registration}</span>}
            {b.address && <span className="block">{b.address}</span>}
          </p>
          <p className="max-w-xl lg:text-right">
            Photographs are illustrative and do not depict actual candidates, placements or employees. We do not use
            employer logos or claim partnerships we cannot verify.
          </p>
        </div>
      </div>
    </footer>
  );
}
