import Link from "next/link";
import { SiteFrame } from "@/components/SiteFrame";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteFrame>
      <p className="eyebrow">Wrong turn</p>
      <h1 className="mt-2 text-title font-bold md:text-display">This street is not on the map.</h1>
      <p className="mt-3 text-ink-2">The page you asked for does not exist, or the city is not live yet.</p>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center rounded-control bg-primary px-6 font-semibold text-primary-ink transition-transform duration-150 hover:opacity-90 active:translate-y-px">
        See every city
      </Link>
    </SiteFrame>
  );
}
