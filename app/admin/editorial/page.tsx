import type { Metadata } from "next";
import { EditorialDesk } from "@/components/EditorialDesk";
import { PageHeader } from "@/components/ui";
import { getCommodities } from "@/lib/market-data";
import { getCountries, listArticles } from "@/lib/repo";

export const metadata: Metadata = { title: "Editorial desk", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function EditorialPage() {
  const [articles, countries, commodities] = await Promise.all([listArticles({ limit: 200 }), getCountries(), getCommodities()]);
  const aiEnabled = Boolean(process.env.ANTHROPIC_API_KEY);
  return (
    <>
      <PageHeader kicker="Module B · CMS" title="Editorial review queue">
        Trigger AI drafts from live market snapshots, edit in markdown and publish to the newsroom.{" "}
        {aiEnabled ? "Claude narrative generation is on." : "Running on the built-in editorial engine — add ANTHROPIC_API_KEY for Claude-written narrative."}
      </PageHeader>
      <EditorialDesk initial={articles} countries={countries} commodities={commodities} />
    </>
  );
}
