import Link from "next/link";

// Bilingual on purpose: not-found boundaries don't receive the locale param.
export default function NotFound() {
  return (
    <main className="wrap flex min-h-[60svh] flex-col justify-center py-24">
      <p className="kicker">404</p>
      <h1 className="mt-4 font-mono text-4xl font-medium uppercase sm:text-6xl">
        Página no encontrada <span className="text-muted">/ Page not found</span>
      </h1>
      <p className="mt-10 flex gap-6">
        <Link href="/es" className="link-mono">← Inicio</Link>
        <Link href="/en" className="link-mono">← Home</Link>
      </p>
    </main>
  );
}
