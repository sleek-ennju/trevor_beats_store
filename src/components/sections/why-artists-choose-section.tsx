import Image from "next/image";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

const reasons = [
  {
    title: "Industry-Quality Sound",
    description:
      "Every beat is professionally mixed and mastered to deliver a clean, polished sound that’s ready for streaming platforms, performances, and commercial use.",
    imageSrc: "/essentials/reason-sound.jpg",
    imageAlt: "Studio speaker setup with cinematic lighting",
  },
  {
    title: "Unique & Original Beats",
    description:
      "Stand out with original, carefully crafted beats designed to match your style and help you create music that truly sets you apart.",
    imageSrc: "/essentials/reason-original.png",
    imageAlt: "Close-up studio hardware and analog recording equipment",
  },
  {
    title: "Fast & Reliable Delivery",
    description:
      "Get your beats and services delivered on time with a smooth, hassle-free process you can count on every step of the way.",
    imageSrc: "/essentials/reason-delivery.png",
    imageAlt: "Music producer working in a professional studio",
  },
];

export function WhyArtistsChooseSection() {
  return (
    <Section spacing="xl" ariaLabelledBy="why-artists-choose-heading">
      <Container size="wide">
        <div>
          <h2
            id="why-artists-choose-heading"
            className="font-heading text-2xl font-semibold text-foreground md:text-3xl"
          >
            Why Artists Choose Trevor Beats
          </h2>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {reasons.map((reason) => (
            <article key={reason.title} className="group">
              <div className="relative aspect-[1.65/1] overflow-hidden rounded-(--radius-4)">
                <Image
                  src={reason.imageSrc}
                  alt={reason.imageAlt}
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/25 via-transparent to-transparent" />
              </div>

              <div className="mt-5">
                <h3 className="font-heading text-xl font-semibold text-foreground">
                  {reason.title}
                </h3>

                <p className="mt-3 max-w-full text-body-sm text-muted-foreground">
                  {reason.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}