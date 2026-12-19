import Image from "@/components/ui/smart-image";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils/utils";

const services = [
  {
    key: "mixingMastering",
    slug: "mixing-and-mastering",
    price: 125,
    image: "/essentials/service-mixing.png",
  },
  {
    key: "musicPromotion",
    slug: "music-promotion",
    price: 450,
    image: "/essentials/service-promotion.png",
  },
  {
    key: "beatCustomization",
    slug: "beat-customization",
    price: 0,
    image: "/essentials/service-customization.png",
  },
  {
    key: "vocalRecording",
    slug: "studio-booking",
    price: 30,
    image: "/essentials/service-recording.png",
  },
  {
    key: "songwriting",
    slug: "songwriting",
    price: 75,
    image: "/essentials/service-songwriting.png",
  },
] as const;

export default async function ServicesPage() {
  const t = await getTranslations("ServicesPage");

  return (
    <main>
      <Container size="wide" className="py-10 pb-28">
        <section className="relative overflow-hidden rounded-3xl p-6 md:p-8">
          <div className="absolute inset-0">
            <Image
              src="/essentials/services-hero-bg.jpg"
              alt={t("heroImageAlt")}
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          </div>

          <div className="absolute inset-0 bg-black/55" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(30,166,84,0.50)_0%,rgba(10,10,10,0.72)_42%,rgba(10,10,10,0.25)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_left,rgba(30,166,84,0.35),transparent_45%)]" />

          <div className="relative z-10 max-w-2xl">
            <h1 className="font-heading text-3xl font-semibold text-white md:text-4xl">
              {t("title")}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-6 text-white/82 md:text-base">
              {t("description")}
            </p>
          </div>
        </section>

        <section className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const serviceTitle = t(`services.${service.key}.title`);

            return (
              <article
                key={service.slug}
                className={cn(
                  "group overflow-hidden rounded-(--radius-4) border border-border bg-card/80",
                  "transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-(--shadow-glow-sm)"
                )}
              >
                <Link
                  href={`/services/${service.slug}`}
                  aria-label={t("viewDetailsAria", {
                    title: serviceTitle,
                  })}
                  className="block"
                >
                  <div className="relative aspect-[1.55/1] overflow-hidden bg-muted">
                    <Image
                      src={service.image}
                      alt={serviceTitle}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />

                    <div className="absolute inset-0 bg-linear-to-t from-black/45 via-black/5 to-transparent" />
                  </div>
                </Link>

                <div className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <Link href={`/services/${service.slug}`}>
                      <h2 className="font-heading text-base font-semibold text-foreground transition-colors group-hover:text-primary">
                        {serviceTitle}
                      </h2>
                    </Link>

                    {service.slug === "beat-customization" ? (
                      <p className="shrink-0 text-sm font-semibold text-primary">
                        {t("customPrice")}
                      </p>
                    ) : (
                      <p className="shrink-0 text-sm font-semibold text-primary">
                        ${service.price}
                      </p>
                    )}
                  </div>

                  <p className="text-sm leading-6 text-muted-foreground">
                    {t(`services.${service.key}.description`)}
                  </p>

                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
                  >
                    {t("seeDetails")}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      </Container>
    </main>
  );
}