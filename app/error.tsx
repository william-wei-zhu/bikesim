"use client";
import { useEffect } from "react";
import { Btn } from "@/components/ui";
import { SiteFrame } from "@/components/SiteFrame";

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <SiteFrame>
      <p className="eyebrow">Flat tire</p>
      <h1 className="mt-2 text-title font-bold md:text-display">Something broke on this page.</h1>
      <p className="mt-3 text-ink-2">Nothing was lost. Try again, and if it keeps happening, reload the page.</p>
      <Btn variant="primary" className="mt-6" onClick={() => retry()}>Try again</Btn>
    </SiteFrame>
  );
}
