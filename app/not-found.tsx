import Link from "next/link";
import Logo from "@/components/Logo";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-[100svh] flex-col items-center justify-center bg-ivory px-6 text-center">
      <Logo variant="stacked" height={110} className="h-auto w-[150px]" />
      <h1 className="mt-10 text-section font-semibold text-navy">This page isn&apos;t here.</h1>
      <p className="mt-4 max-w-md text-lead text-slate-600">The link may be old or mistyped. Let&apos;s get you back on track.</p>
      <Link href="/" className="btn-primary mt-8">
        Return to Homepage
      </Link>
    </main>
  );
}
