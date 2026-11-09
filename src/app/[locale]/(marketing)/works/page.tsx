import type { Metadata } from "next";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Container } from "@/components/ui/container";
import { FeaturedProductions } from "@/components/works/featured-productions";
import { ProducerIndex } from "@/components/works/producer-index";
import { SpotifyListeningSection } from "@/components/works/spotify-listening-section";
import { Link } from "@/i18n/navigation";
import { getSpotifyCatalogue } from "@/lib/spotify/catalogue";

// Resolve the catalogue at request time so a transient build-time Spotify
// failure cannot freeze the empty fallback into the deployed page.
export const dynamic = "force-dynamic";

type WorksPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: WorksPageProps): Promise<Metadata> {
  const { locale } = await params;
  const isFrench = locale === "fr";

  return {
    title: isFrench
      ? "Œuvres sélectionnées et crédits de production"
      : "Selected Works & Production Credits",
    description: isFrench
      ? "Découvrez les productions, collaborations et crédits sélectionnés de Trevor Beats."
      : "Explore selected records, collaborations, and production credits by Trevor Beats.",
    alternates: {
      canonical: `/${locale}/works`,
      languages: {
        en: "/en/works",
        fr: "/fr/works",
      },
    },
    openGraph: {
      title: isFrench
        ? "Œuvres sélectionnées | Trevor Beats"
        : "Selected Works | Trevor Beats",
      description: isFrench
        ? "Un catalogue vivant des productions et collaborations de Trevor Beats."
        : "A living catalogue of records produced and shaped by Trevor Beats.",
      url: `/${locale}/works`,
      type: "website",
    },
  };
}

export default async function WorksPage({ params }: WorksPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, catalogue] = await Promise.all([
    getTranslations("WorksPage"),
    getSpotifyCatalogue(),
  ]);
  const featuredTracks = catalogue.tracks
    .filter((track) => track.featured)
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 4);

  return (
    <div className="overflow-hidden">
      <section className="relative border-b border-border">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_28%,rgba(30,166,84,0.14),transparent_30%),linear-gradient(to_bottom,transparent,rgba(30,166,84,0.03))]" />
        <Container size="wide" className="relative py-16 md:py-24 lg:py-32">
          <div className="grid gap-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)] lg:items-end">
            <div>
              <div className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.24em] text-primary">
                <span>{t("hero.eyebrow")}</span>
                <span className="h-px w-12 bg-primary/50" />
                <span>{new Date().getFullYear()}</span>
              </div>
              <h1 className="mt-8 font-heading text-[clamp(3.6rem,11vw,10rem)] font-semibold leading-[0.79] tracking-[-0.075em]">
                <span className="block">{t("hero.selected")}</span>
                <span className="block pl-[0.16em] text-primary">
                  {t("hero.works")}
                </span>
              </h1>
            </div>

            <div className="border-l border-border pl-6 md:pl-8">
              <p className="max-w-md text-lg leading-8 text-muted-foreground md:text-xl">
                {t("hero.description")}
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-5">
                <a
                  href="#producer-index"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-(--shadow-glow-sm) transition-transform hover:-translate-y-0.5"
                >
                  {t("hero.explore")}
                  <ArrowDown className="h-4 w-4" />
                </a>
                {catalogue.playlistUrl ? (
                  <a
                    href={catalogue.playlistUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
                  >
                    {t("hero.listen")}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : null}
              </div>

              <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-border pt-6">
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    {t("hero.records")}
                  </dt>
                  <dd className="mt-2 font-heading text-3xl font-semibold">
                    {String(catalogue.tracks.length).padStart(2, "0")}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    {t("hero.artists")}
                  </dt>
                  <dd className="mt-2 font-heading text-3xl font-semibold">
                    {String(
                      new Set(catalogue.tracks.flatMap((track) => track.artists))
                        .size
                    ).padStart(2, "0")}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </Container>
      </section>

      <Container size="wide">
        {catalogue.tracks.length > 0 ? (
          <>
            <FeaturedProductions
              tracks={featuredTracks}
              labels={{
                eyebrow: t("featured.eyebrow"),
                title: t("featured.title"),
                description: t("featured.description"),
                listen: t("featured.listen"),
                selectedCredit: t("common.selectedCredit"),
              }}
            />

            <ProducerIndex
              tracks={catalogue.tracks}
              labels={{
                eyebrow: t("index.eyebrow"),
                title: t("index.title"),
                description: t("index.description"),
                searchPlaceholder: t("index.searchPlaceholder"),
                all: t("index.all"),
                selectedCredit: t("common.selectedCredit"),
                noResults: t("index.noResults"),
                openRecord: t("index.openRecord"),
                listenOnSpotify: t("index.listenOnSpotify"),
                close: t("index.close"),
                album: t("index.album"),
                role: t("index.role"),
                year: t("index.year"),
              }}
            />
          </>
        ) : (
          <section id="producer-index" className="border-t border-border py-20 md:py-28">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {t("index.eyebrow")}
            </p>
            <h2 className="mt-5 max-w-3xl font-heading text-4xl font-semibold leading-tight md:text-6xl">
              {t("sync.title")}
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground">
              {t("sync.description")}
            </p>
          </section>
        )}

        {catalogue.playlistId && catalogue.playlistUrl ? (
          <SpotifyListeningSection
            playlistId={catalogue.playlistId}
            playlistUrl={catalogue.playlistUrl}
            labels={{
              eyebrow: t("listen.eyebrow"),
              title: t("listen.title"),
              description: t("listen.description"),
              openPlaylist: t("listen.openPlaylist"),
            }}
          />
        ) : null}

        <section className="border-t border-border py-20 md:py-28">
          <div className="rounded-[2rem] border border-border bg-[linear-gradient(135deg,var(--color-card),rgba(30,166,84,0.09))] px-6 py-14 md:px-12 md:py-20 lg:flex lg:items-end lg:justify-between lg:gap-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                {t("cta.eyebrow")}
              </p>
              <h2 className="mt-5 max-w-4xl font-heading text-4xl font-semibold leading-[1.02] md:text-7xl">
                {t("cta.title")}
              </h2>
              <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground">
                {t("cta.description")}
              </p>
            </div>
            <Link
              href="/services"
              className="mt-9 inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-7 py-4 text-sm font-semibold text-white shadow-(--shadow-glow-sm) transition-transform hover:-translate-y-0.5 lg:mt-0"
            >
              {t("cta.button")}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </Container>
    </div>
  );
}
