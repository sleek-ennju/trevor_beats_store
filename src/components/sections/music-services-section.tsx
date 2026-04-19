import {
  AudioWaveform,
  ChartNoAxesColumn,
  SlidersHorizontal,
  MicVocal,
  PencilLine,
  Megaphone,
} from "lucide-react";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ServiceCard } from "@/components/services/service-card";

const services = [
  {
    title: "Mixing & Mastering",
    description:
      "Professional mixing and mastering to give your track a clean, industry-quality sound.",
    href: "/services/mixing-and-mastering",
    icon: <AudioWaveform className="h-6 w-6" strokeWidth={1.9} />,
  },
  {
    title: "Music Promotion",
    description:
      "Promote your music to a wider audience and increase streams, reach, and visibility.",
    href: "/services/music-promotion",
    icon: <ChartNoAxesColumn className="h-6 w-6" strokeWidth={1.9} />,
  },
  {
    title: "Beat Customization",
    description:
      "Get a beat tailored to your style with custom arrangements and unique sound elements.",
    href: "/services/beat-customization",
    icon: <SlidersHorizontal className="h-6 w-6" strokeWidth={1.9} />,
  },
  {
    title: "Vocal Recording",
    description:
      "Record your vocals in a professional studio environment with high-quality equipment.",
    href: "/services/vocal-recording",
    icon: <MicVocal className="h-6 w-6" strokeWidth={1.9} />,
  },
  {
    title: "Songwriting",
    description:
      "Collaborate on lyrics and melodies to create songs that connect with your audience.",
    href: "/services/songwriting",
    icon: <PencilLine className="h-6 w-6" strokeWidth={1.9} />,
  },
  {
    title: "TikTok Promotion",
    description:
      "Boost your music on TikTok with targeted promotion to reach viral potential.",
    href: "/services/tiktok-promotion",
    icon: <Megaphone className="h-6 w-6" strokeWidth={1.9} />,
  },
];

export function MusicServicesSection() {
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
            Our Music Services
          </h2>

          <p className="mt-3 text-body-sm text-muted-foreground md:text-body-md">
            Take your sound to the next level with professional music services.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:mt-12 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <ServiceCard
              key={service.title}
              title={service.title}
              description={service.description}
              href={service.href}
              icon={service.icon}
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}