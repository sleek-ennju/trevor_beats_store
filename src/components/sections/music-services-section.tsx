import {
  AudioWaveform,
  ChartNoAxesColumn,
  SlidersHorizontal,
  MicVocal,
  PencilLine,
} from "lucide-react";

import { getTranslations } from "next-intl/server";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ServiceCard } from "@/components/services/service-card";

const services = [
  {
    key: "mixingMastering",
    href: "/services/mixing-and-mastering",
    icon: <AudioWaveform className="h-6 w-6" strokeWidth={1.9} />,
  },
  {
    key: "musicPromotion",
    href: "/services/music-promotion",
    icon: <ChartNoAxesColumn className="h-6 w-6" strokeWidth={1.9} />,
  },
  {
    key: "beatCustomization",
    href: "/services/beat-customization",
    icon: <SlidersHorizontal className="h-6 w-6" strokeWidth={1.9} />,
  },
  {
    key: "vocalRecording",
    href: "/services/studio-booking",
    icon: <MicVocal className="h-6 w-6" strokeWidth={1.9} />,
  },
  {
    key: "songwriting",
    href: "/services/songwriting",
    icon: <PencilLine className="h-6 w-6" strokeWidth={1.9} />,
  },
] as const;

export async function MusicServicesSection() {
  const t = await getTranslations("MusicServices");

  return (
    <Section
      spacing="xl"
      ariaLabelledBy="music-services-heading"
      className="bg-[#f7f7f7] text-foreground dark:bg-[#0D0D0D]"
    >
      <Container size="wide">
        <div className="mx-auto max-w-3xl text-center">
          <h2
            id="music-services-heading"
            className="font-heading text-2xl font-semibold text-foreground md:text-3xl"
          >
            {t("title")}
          </h2>

          <p className="mt-3 text-body-sm text-muted-foreground md:text-body-md">
            {t("description")}
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:mt-12 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <ServiceCard
              key={service.key}
              title={t(`${service.key}.title`)}
              description={t(`${service.key}.description`)}
              href={service.href}
              icon={service.icon}
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}