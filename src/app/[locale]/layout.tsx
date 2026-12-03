import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { hasLocale, locales, type Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { profile } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import "../globals.css";

const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: "500", variable: "--font-plex-mono" });
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-plex-sans", preload: false });

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const title = `${profile.name} — ${profile.role}`;
  return {
    metadataBase: siteUrl,
    title: { default: title, template: `%s · ${profile.name}` },
    description: dictionaries[locale].meta.description,
    alternates: { canonical: `/${locale}`, languages: { es: "/es", en: "/en", "x-default": "/es" } },
    openGraph: { type: "profile", title, siteName: profile.name, locale: locale === "es" ? "es_AR" : "en_US" },
    twitter: { card: "summary_large_image" },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const t = dictionaries[locale];
  const other: Locale = locale === "es" ? "en" : "es";
  const nav = [
    ["about", t.nav.about],
    ["experience", t.nav.experience],
    ["projects", t.nav.projects],
    ["skills", t.nav.skills],
    ["contact", t.nav.contact],
  ] as const;

  return (
    // suppressHydrationWarning: the inline script below adds data-revealed before React hydrates.
    <html lang={locale} className={`${mono.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Hero reveal once per session: repeat visits get data-revealed before first paint (no animation);
            the first visit gets it after the 1.05 s animation, so client-side navigation never replays it. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var d=document.documentElement,s=sessionStorage;if(s.getItem("eg-reveal"))d.dataset.revealed="";else{s.setItem("eg-reveal","1");setTimeout(function(){d.dataset.revealed=""},1200)}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <a href="#main" className="skip">
          {t.skip}
        </a>
        <header className="sticky top-0 z-40 border-b border-rule bg-paper/90 backdrop-blur">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-6 py-3 md:h-14 md:py-0">
            <Link href={`/${locale}`} className="font-mono text-sm font-medium uppercase tracking-wider">
              EG <span className="text-muted">/ {t.hero.kicker}</span>
            </Link>
            <nav aria-label={t.nav.label} className="order-last -mx-1 w-full overflow-x-auto md:order-none md:mx-0 md:w-auto">
              <ul className="flex gap-5 px-1 pt-2 whitespace-nowrap md:gap-6 md:pt-0">
                {nav.map(([id, label]) => (
                  <li key={id}>
                    <Link href={`/${locale}#${id}`} className="link-mono">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <LanguageSwitch target={other} label={t.lang.label} short={t.lang.short} />
          </div>
        </header>
        <div id="main" tabIndex={-1} className="outline-none">
          {children}
        </div>
        <footer className="border-t border-rule">
          <div className="wrap flex flex-col gap-2 py-8 font-mono text-xs text-muted sm:flex-row sm:justify-between">
            <p>{profile.name} · {profile.location}</p>
            <p>{t.footer}</p>
          </div>
        </footer>
        {/* /_vercel/* scripts only exist on Vercel; skip them elsewhere to avoid 404s */}
        {process.env.VERCEL && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
