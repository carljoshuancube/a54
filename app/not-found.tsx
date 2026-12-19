import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto mt-10 max-w-lg py-14 text-center">
      <p className="kicker">404</p>
      <h1 className="h-display mt-2 text-3xl">Off the map</h1>
      <p className="mt-2 text-sm text-muted">We couldn&apos;t find that page, story or country.</p>
      <div className="mt-6 flex justify-center gap-2">
        <Link href="/" className="btn-accent">Back to terminal</Link>
        <Link href="/countries" className="btn-ghost">54 countries</Link>
      </div>
    </div>
  );
}
