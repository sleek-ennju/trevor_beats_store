import Image from "@/components/ui/smart-image";
import { getTranslations } from "next-intl/server";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

const reasons = [
  {
    key: "industrySound",
    imageSrc: "/essentials/reason-sound.jpg",
    imageAltKey: "industrySoundAlt",
  },
  {
    key: "originalBeats",
    imageSrc: "/essentials/reason-original.png",
    imageAltKey: "originalBeatsAlt",
  },
  {
    key: "fastDelivery",
    imageSrc: "/essentials/reason-delivery.png",
    imageAltKey: "fastDeliveryAlt",
  },
] as const;

export async function WhyArtistsChooseSection() {
  const t = await getTranslations("WhyArtistsChoose");

  return (
    <Section spacing="xl" ariaLabelledBy="why-artists-choose-heading">
      <Container size="wide">
        <div>
          <h2
            id="why-artists-choose-heading"
            className="font-heading text-2xl font-semibold text-foreground md:text-3xl"
          >
            {t("title")}
          </h2>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {reasons.map((reason) => (
            <article key={reason.key} className="group">
              <div className="relative aspect-[1.65/1] overflow-hidden rounded-(--radius-4)">
                <Image
                  src={reason.imageSrc}
                  alt={t(reason.imageAltKey)}
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                />

                <div className="absolute inset-0 bg-linear-to-t from-black/25 via-transparent to-transparent" />
              </div>

              <div className="mt-5">
                <h3 className="font-heading text-xl font-semibold text-foreground">
                  {t(`${reason.key}.title`)}
                </h3>

                <p className="mt-3 max-w-full text-body-sm text-muted-foreground">
                  {t(`${reason.key}.description`)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}