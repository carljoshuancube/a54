import type { Metadata } from "next";
import { CountryDirectory } from "@/components/CountryDirectory";
import { PageHeader } from "@/components/ui";
import { getCountries } from "@/lib/repo";

export const metadata: Metadata = { title: "54-Country Investment Matrix" };
export const revalidate = 3600;

export default async function CountriesPage() {
  const countries = await getCountries();
  return (
    <>
      <PageHeader kicker="Module C" title="54-country macro, policy & cross-border matrix">
        Central bank rates, inflation, FX regimes, sovereign ratings and investor access rules for every African state, grouped by regional bloc.
      </PageHeader>
      <div className="card">
        <CountryDirectory countries={countries} />
      </div>
    </>
  );
}
