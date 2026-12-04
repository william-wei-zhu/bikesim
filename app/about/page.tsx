import type { Metadata } from "next";
import Image from "next/image";
import { SiteFrame } from "@/components/SiteFrame";
import { HowItIsBuilt, BuiltWith } from "@/components/about/Architecture";
import { Closing, Figures, HowItWorks, MapVsRide, TwoRides } from "@/components/about/Story";
import { CalmFirst, Scoring, StressLevels } from "@/components/about/Stress";
import { Crashes, DataSources, Limits } from "@/components/about/Sources";

export const metadata: Metadata = {
  title: "About",
  description: "How BikeSim works: stress scores for every street, a lowest-stress route, and a virtual ride in Street View or 3D.",
};

// Each section is one visual with a line of text at most; the sections live in components/about.
export default function AboutPage() {
  return (
    <SiteFrame>
      <Image src="/brand/bikesim-mark-512.png" alt="BikeSim logo" width={160} height={160} className="size-32 rounded-[28px] md:size-40" priority />
      <h1 className="mt-6 text-[2rem] font-bold md:text-[2.6rem]">Feel it before you ride it.</h1>
      <p className="mt-4 text-[1.1rem] leading-[1.7]">
        BikeSim lets you see how stressful every block of a city bike trip is and ride the route virtually before you get on a bike.
      </p>
      <Figures />

      <MapVsRide />
      <HowItWorks />
      <StressLevels />
      <Scoring />
      <CalmFirst />
      <TwoRides />
      <Crashes />
      <DataSources />
      <Limits />
      <HowItIsBuilt />
      <BuiltWith />
      <Closing />
    </SiteFrame>
  );
}
