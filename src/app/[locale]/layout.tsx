import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { MobileMenu } from "@/components/MobileMenu";
import { hasLocale, locales, type Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { profile } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import "../globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-geist" });
// Mono is not preloaded, so it never competes with the hero portrait. display "optional": if it is not
// ready for the first render it is skipped for that load, so a late swap cannot shift the case-study
// headings (measured CLS 0.2 with the default "swap").
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", preload: false, display: "optional" });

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
    ["projects", t.nav.projects],
    ["experience", t.nav.experience],
    ["about", t.nav.about],
    ["skills", t.nav.skills],
  ] as const;

  return (
    // suppressHydrationWarning: the inline script below adds data-intro before React hydrates.
    <html lang={locale} className={`${mono.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Hero intro, once per session, md+ and motion allowed: data-intro="wait" holds the closed state
            from the first paint; window.egIntro() (called when the portrait is decoded, see
            HeroPortraitReveal) switches it to "play". 3 s fallback in case the hero never reports. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var d=document.documentElement,s=sessionStorage,k="eg-intro";if(!s.getItem(k)&&matchMedia("(min-width:48rem) and (prefers-reduced-motion:no-preference)").matches){s.setItem(k,"1");d.dataset.intro="wait";var t,p=function(){if(d.dataset.intro!=="wait")return;clearTimeout(t);d.dataset.intro="play";setTimeout(function(){delete d.dataset.intro},1300)};window.egIntro=p;t=setTimeout(p,3000)}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <a href="#main" className="skip">
          {t.skip}
        </a>
        <header className="sticky top-0 z-40 pt-3.5">
          <div className="wrap">
            <div className="flex h-14 items-center justify-between gap-4 rounded-[14px] border border-line bg-card/85 pr-2 pl-[18px] backdrop-blur-[10px]">
              <Link href={`/${locale}`} className="text-[15px] font-semibold hover:text-accent">
                {profile.name}
                <span className="text-accent">.</span>
              </Link>
              <nav aria-label={t.nav.label} className="hidden lg:block">
                <ul className="flex gap-7 text-sm text-body">
                  {nav.map(([id, label]) => (
                    <li key={id}>
                      <Link href={`/${locale}#${id}`} className="hover:text-accent">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="flex items-center gap-2">
                <LanguageSwitch current={locale} target={other} label={t.lang.label} />
                <a href={profile.contact.cv} download className="btn-d hidden min-h-10 lg:inline-flex">
                  CV
                </a>
                <Link href={`/${locale}#contact`} className="btn-d btn-d-solid hidden min-h-10 lg:inline-flex">
                  {t.nav.contact}
                </Link>
                <MobileMenu
                  label={t.d.menu}
                  items={[
                    ...nav.map(([id, label]) => ({ href: `/${locale}#${id}`, label })),
                    { href: `/${locale}#contact`, label: t.nav.contact },
                    { href: profile.contact.cv, label: "CV (PDF)", download: true },
                  ]}
                />
              </div>
            </div>
          </div>
        </header>
        <div id="main" tabIndex={-1} className="outline-none">
          {children}
        </div>
        <footer className="wrap">
          <div className="label flex flex-wrap justify-between gap-3 pt-7 pb-10">
            <p>
              © {profile.name} · {profile.location}
            </p>
            <p>{t.d.footer}</p>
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
