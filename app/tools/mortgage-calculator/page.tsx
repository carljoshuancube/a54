import type { Metadata } from "next";
import { MortgageCalculator } from "@/components/MortgageCalculator";
import { PageHeader } from "@/components/ui";
import { getFx } from "@/lib/market-data";
import { getCountries, getMortgageProfiles } from "@/lib/repo";

export const metadata: Metadata = { title: "Multi-country mortgage calculator" };
export const revalidate = 300;

export default async function MortgagePage({ searchParams }: { searchParams: Promise<{ countries?: string }> }) {
  const { countries: qs = "" } = await searchParams;
  const [profiles, countries, fx] = await Promise.all([getMortgageProfiles(), getCountries(), getFx()]);
  return (
    <>
      <PageHeader kicker="Module D" title="Multi-country mortgage comparison">
        Compare real-estate financing across up to four African markets. LTV caps and rate spreads adjust to your residency status; every country default is editable.
      </PageHeader>
      <MortgageCalculator profiles={profiles} countries={countries} fx={fx} initialSelection={qs.split(",").filter(Boolean)} />
    </>
  );
}
