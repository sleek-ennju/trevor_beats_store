import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";

import { getFeaturedBeatsFromApi } from "@/lib/api/beats-api";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { BeatCard } from "@/components/beats/beat-card";

export async function FeaturedBeatsSection() {
  const t = await getTranslations("FeaturedBeats");

  const featuredBeats = await getFeaturedBeatsFromApi(4).catch(() => []);

  if (featuredBeats.length === 0) {
    return null;
  }

  return (
    <Section spacing="xl" ariaLabelledBy="featured-beats-heading">
      <Container size="wide">
        <div className="flex flex-col items-center text-center">
          <h2
            id="featured-beats-heading"
            className="font-heading text-2xl font-semibold text-foreground md:text-3xl"
          >
            {t("title")}
          </h2>

          <p className="mt-2 text-body-sm text-muted-foreground">
            {t("description")}
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {featuredBeats.map((beat) => (
            <BeatCard
              key={beat.id}
              id={beat.id}
              slug={beat.slug}
              title={beat.title}
              bpm={beat.bpm}
              keyLabel={beat.key}
              price={beat.price}
              imageSrc={beat.image}
              previewSrc={beat.audioUrl}
              href={`/beats/${beat.slug}`}
            />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link href="/beats">
            <Button size="md">{t("viewMore")}</Button>
          </Link>
        </div>
      </Container>
    </Section>
  );
}