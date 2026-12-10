import { Building2, CalendarClock, UserRoundSearch, Wallet } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function ServiceOverview() {
  const items = [
    { icon: Building2, label: "MNC Employment Placement" },
    ...(siteConfig.placement.showTimeline ? [{ icon: CalendarClock, label: "Up to 45-Day Placement Process" }] : []),
    { icon: UserRoundSearch, label: "Candidate Eligibility Assessment" },
    { icon: Wallet, label: "Paid Placement Service" },
  ];
  return (
    <section aria-label="Service overview" className="border-y border-line bg-white">
      <ul className="container grid grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, label }, i) => (
          <li
            key={label}
            className={`flex items-center gap-3 py-5 sm:gap-4 sm:py-7 lg:justify-center ${
              i % 2 === 0 ? "pr-3" : "border-l border-line pl-4 sm:pl-6"
            } ${i < 2 ? "border-b border-line lg:border-b-0" : ""} ${i > 0 ? "lg:border-l lg:pl-6" : ""}`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-teal/25 text-teal sm:h-11 sm:w-11">
              <Icon aria-hidden className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <span className="text-[0.875rem] font-medium leading-snug text-navy sm:text-[0.9375rem]">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
