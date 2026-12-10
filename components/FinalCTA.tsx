import Image from "next/image";
import { EnquiryButton, PaidDisclosure, Reveal } from "@/components/ui";

export default function FinalCTA() {
  return (
    <section aria-labelledby="final-title" className="pb-24 pt-4 sm:pb-28 lg:pb-32">
      <div className="container">
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] border border-line bg-[#F6F3EC] lg:min-h-[480px]">
            {/* Mobile: photograph on top */}
            <div className="relative aspect-[16/10] lg:hidden">
              <Image
                src="/images/career-bridge-banner.webp"
                alt="A teal bridge walkway leading to a modern corporate campus"
                fill
                quality={80}
                sizes="100vw"
                className="object-cover object-[85%_center]"
              />
            </div>
            {/* Desktop: panoramic background; text sits in the image's open space */}
            <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
              <Image
                src="/images/career-bridge-banner.webp"
                alt=""
                fill
                quality={80}
                sizes="(min-width: 1280px) 1216px, 100vw"
                className="object-cover object-right"
              />
              <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[62%] bg-gradient-to-r from-[#F6F3EC] via-[#F6F3EC]/90 to-transparent" />
            </div>
            <div className="relative p-7 sm:p-10 lg:flex lg:min-h-[480px] lg:max-w-[520px] lg:flex-col lg:justify-center lg:p-14">
              <h2 id="final-title" className="text-section font-semibold text-navy">
                Your next career move
                <br />
                <span className="text-teal">starts here.</span>
              </h2>
              <p className="mt-5 max-w-md text-lead text-slate-600">
                Take the first step towards exploring suitable corporate career opportunities.
              </p>
              <EnquiryButton className="mt-8 w-full sm:w-auto sm:self-start" />
              <PaidDisclosure className="mt-5 max-w-md" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
