import type { Metadata } from "next";
import { AdminNav } from "@/components/AdminNav";
import { EditorialDesk } from "@/components/EditorialDesk";
import { PageHeader } from "@/components/ui";
import { getStoryTotals } from "@/lib/analytics";
import { geminiEnabled } from "@/lib/gemini";
import { getCommodities } from "@/lib/market-data";
import { getCountries, listArticles } from "@/lib/repo";

export const metadata: Metadata = { title: "Editorial desk", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function EditorialPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  const [articles, countries, commodities, stats] = await Promise.all([listArticles({ limit: 300 }), getCountries(), getCommodities(), getStoryTotals()]);
  return (
    <>
      <PageHeader kicker="a54 back end" title="Newsroom">
        Write stories yourself or with Gemini, add cover images and audio, then publish now or schedule them.
      </PageHeader>
      <AdminNav active="desk" />
      <EditorialDesk
        initial={articles}
        countries={countries}
        commodities={commodities}
        stats={stats}
        openId={id}
        geminiOn={geminiEnabled()}
        claudeOn={Boolean(process.env.ANTHROPIC_API_KEY)}
        uploadsOn={Boolean(process.env.BLOB_READ_WRITE_TOKEN)}
      />
    </>
  );
}
