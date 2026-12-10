import ParallaxImage from "@/components/ParallaxImage";
import { EnquiryButton, Eyebrow, Reveal } from "@/components/ui";

export default function CorporateCareers() {
  return (
    <section aria-labelledby="corporate-title" className="py-20 sm:py-24 lg:py-32">
      <div className="container">
        <div className="relative lg:grid lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-9 lg:col-start-4 lg:row-start-1">
            <ParallaxImage
              src="/images/corporate-careers.webp"
              alt="A team of young professionals collaborating around a laptop in a bright corporate office"
              sizes="(min-width: 1280px) 900px, (min-width: 1024px) 75vw, 100vw"
              className="aspect-[4/3] rounded-[28px] bg-sage sm:aspect-[16/10] lg:aspect-[16/10]"
              imgClassName="object-cover object-[60%_center]"
              strength={50}
            />
          </Reveal>

          <Reveal
            delay={0.12}
            className="relative z-10 -mt-16 mx-2 rounded-[26px] bg-navy p-6 text-white shadow-lift sm:mx-8 sm:-mt-24 sm:p-10 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:mx-0 lg:mt-0"
          >
            <Eyebrow className="text-[#5FD3C7] before:bg-[#5FD3C7]">A world of opportunities</Eyebrow>
            <h2 id="corporate-title" className="mt-4 text-section font-semibold text-white">
              Imagine your next professional chapter.
            </h2>
            <p className="mt-5 text-lead text-white/75">
              Explore IT and Non-IT corporate career opportunities, where available, aligned with your qualifications, experience and ambitions.
            </p>
            <EnquiryButton className="mt-8 w-full whitespace-nowrap px-5 sm:w-auto sm:px-6" withArrow={false}>
              Start With an Eligibility Check
            </EnquiryButton>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
