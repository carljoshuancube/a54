import type { Metadata } from "next";
import { AfricaMap } from "@/components/AfricaMap";
import { PageHeader } from "@/components/ui";
import { getExchanges, getStocks } from "@/lib/market-data";

export const metadata: Metadata = { title: "Exchange map" };
export const revalidate = 60;

export default async function MapPage() {
  const [exchanges, stocks] = await Promise.all([getExchanges(), getStocks()]);
  return (
    <>
      <PageHeader kicker="Library · tool" title="Africa's stock exchanges, live">
        Tap a dot for that exchange&apos;s top and bottom five stocks today.
      </PageHeader>
      <section className="card flex h-[calc(100svh-190px)] min-h-[560px] flex-col">
        <div className="min-h-0 flex-1">
          <AfricaMap exchanges={exchanges} stocks={stocks} />
        </div>
      </section>
    </>
  );
}
