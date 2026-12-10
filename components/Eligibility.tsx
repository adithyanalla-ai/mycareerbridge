"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { EnquiryButton, Eyebrow, Reveal } from "@/components/ui";

const cards = [
  {
    title: "Freshers & Graduates",
    text: "Ready to take your first step into the professional world?",
    src: "/images/freshers-graduates.webp",
    alt: "A young woman graduate holding folders on a green campus walkway",
    pos: "object-[50%_30%]",
  },
  {
    title: "Career Restart",
    text: "Exploring opportunities after a career break?",
    src: "/images/career-restart.webp",
    alt: "A woman working thoughtfully on her laptop at home",
    pos: "object-[35%_40%]",
  },
  {
    title: "Career Growth",
    text: "Looking for your next professional opportunity?",
    src: "/images/career-growth.webp",
    alt: "A confident young professional holding a laptop in a modern office",
    pos: "object-[50%_30%]",
  },
];

export default function Eligibility() {
  return (
    <section id="eligibility" aria-labelledby="eligibility-title" className="anchor-section bg-white py-20 sm:py-24 lg:py-32">
      <div className="container">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <Eyebrow>Who can enquire</Eyebrow>
            <h2 id="eligibility-title" className="mt-4 text-section font-semibold text-navy">
              Different journeys.
              <br />
              <span className="text-teal">One next step.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="text-lead text-slate-600">
              Explore IT and Non-IT career opportunities, where available, based on your education, experience and preferences.
            </p>
          </Reveal>
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-7">
          {cards.map((c, i) => (
            <Reveal as="li" key={c.title} delay={0.08 * i} className={i === 2 ? "sm:col-span-2 lg:col-span-1" : ""}>
              <motion.article
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                className="group h-full overflow-hidden rounded-[24px] border border-line bg-ivory transition-shadow duration-300 hover:shadow-lift"
              >
                <div className={`relative overflow-hidden ${i === 2 ? "aspect-[4/5] sm:aspect-[16/9] lg:aspect-[4/5]" : "aspect-[4/5]"}`}>
                  <Image
                    src={c.src}
                    alt={c.alt}
                    fill
                    quality={80}
                    sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                    className={`object-cover ${c.pos} transition-transform duration-700 ease-out group-hover:scale-[1.04]`}
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-navy backdrop-blur">
                    0{i + 1}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-[1.25rem] font-semibold tracking-tight text-navy">{c.title}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">{c.text}</p>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-12 flex flex-col items-start gap-4 rounded-[24px] border border-line bg-ivory p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <p className="max-w-2xl text-[0.9375rem] leading-relaxed text-slate-600">
            <span className="font-semibold text-navy">Candidate eligibility assessment.</span> Placement depends on your
            qualifications, experience and each employer&apos;s requirements.
          </p>
          <EnquiryButton className="w-full shrink-0 sm:w-auto" />
        </Reveal>
      </div>
    </section>
  );
}
