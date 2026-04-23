import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { BeatCard } from "@/components/beats/beat-card";

const featuredBeats = [
  {
    id: "dark-trap-1",
    slug: "dark-trap-type-beat-1",
    title: "Dark Trap Type Beat",
    bpm: 140,
    keyLabel: "F Minor",
    price: 49.99,
    imageSrc: "/essentials/featured-beat-1.png",
    previewSrc: "/essentials/previews/featured-beat-1.mp3",
  },
  {
    id: "dark-trap-2",
    slug: "dark-trap-type-beat-2",
    title: "Dark Trap Type Beat",
    bpm: 140,
    keyLabel: "F Minor",
    price: 49.99,
    imageSrc: "/essentials/featured-beat-2.png",
    previewSrc: "/essentials/previews/featured-beat-2.mp3",
  },
  {
    id: "dark-trap-3",
    slug: "dark-trap-type-beat-3",
    title: "Dark Trap Type Beat",
    bpm: 140,
    keyLabel: "F Minor",
    price: 49.99,
    imageSrc: "/essentials/featured-beat-3.png",
    previewSrc: "/essentials/previews/featured-beat-1.mp3",
  },
  {
    id: "dark-trap-4",
    slug: "dark-trap-type-beat-4",
    title: "Dark Trap Type Beat",
    bpm: 140,
    keyLabel: "F Minor",
    price: 49.99,
    imageSrc: "/essentials/featured-beat-4.png",
    previewSrc: "/essentials/previews/featured-beat-2.mp3",
  },
];

export function FeaturedBeatsSection() {
  return (
    <Section spacing="xl" ariaLabelledBy="featured-beats-heading">
      <Container size="wide">
        <div className="flex flex-col items-center text-center">
          <h2
            id="featured-beats-heading"
            className="font-heading text-2xl font-semibold text-foreground md:text-3xl"
          >
            Featured Beats
          </h2>

          <p className="mt-2 text-body-sm text-muted-foreground">
            Listen to some of Trevor&apos;s most popular beats.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {featuredBeats.map((beat) => (
            <BeatCard
              key={beat.id}
              id={beat.id}
              title={beat.title}
              bpm={beat.bpm}
              keyLabel={beat.keyLabel}
              price={beat.price}
              imageSrc={beat.imageSrc}
              previewSrc={beat.previewSrc}
              href={`/beats/${beat.slug}`}
            />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link href="/beats">
            <Button size="md">View More Beats</Button>
          </Link>
        </div>
      </Container>
    </Section>
  );
}