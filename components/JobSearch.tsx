import { Compass, Repeat2, Route } from "lucide-react";
import ParallaxImage from "@/components/ParallaxImage";
import { EnquiryButton, Eyebrow, Reveal } from "@/components/ui";

const points = [
  { icon: Repeat2, title: "Repeated applications", text: "Sending applications again and again, often without hearing back." },
  { icon: Compass, title: "Unclear direction", text: "Not knowing which corporate roles genuinely suit your profile." },
  { icon: Route, title: "Complex processes", text: "Recruitment steps that feel hard to navigate on your own." },
];

export default function JobSearch() {
  return (
    <section aria-labelledby="job-search-title" className="py-20 sm:py-24 lg:py-32">
      <div className="container grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-7">
          <div className="relative">
            <ParallaxImage
              src="/images/job-search.webp"
              alt="A young man reviewing papers at a desk at home, considering his job options"
              sizes="(min-width: 1280px) 720px, (min-width: 1024px) 56vw, 100vw"
              className="aspect-[4/3] rounded-[28px] bg-sage"
              imgClassName="object-cover object-[40%_center]"
            />
            <div aria-hidden className="pointer-events-none absolute -bottom-5 -right-3 -z-10 h-2/3 w-2/3 rounded-[28px] bg-sage sm:-right-5" />
          </div>
        </Reveal>

        <div className="lg:col-span-5">
          <Reveal>
            <Eyebrow>The waiting period</Eyebrow>
            <h2 id="job-search-title" className="mt-4 text-section font-semibold text-navy">
              Too many applications.
              <br />
              <span className="text-teal">Too few answers?</span>
            </h2>
            <p className="mt-5 text-lead text-slate-600">
              Finding the right career opportunity can take time. MyCareerBridge offers a structured approach to
              understanding your profile and exploring suitable corporate opportunities.
            </p>
          </Reveal>

          <ul className="mt-8 space-y-5">
            {points.map(({ icon: Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={0.08 * i} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-teal shadow-soft">
                  <Icon aria-hidden className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <div>
                  <h3 className="text-[1rem] font-semibold text-navy">{title}</h3>
                  <p className="mt-0.5 text-[0.9375rem] leading-relaxed text-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </ul>

          <Reveal delay={0.2} className="mt-9">
            <EnquiryButton>Explore Your Next Step</EnquiryButton>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
