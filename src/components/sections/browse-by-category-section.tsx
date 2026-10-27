import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { CategoryCard } from "@/components/categories/category-card";
import { cn } from "@/lib/utils/utils";

const categories = [
  {
    title: "Trap Beats",
    beatCount: 48,
    imageSrc: "/essentials/category-trap.png",
    href: "/beats?genre=trap",
  },
  {
    title: "Drill Beats",
    beatCount: 24,
    imageSrc: "/essentials/category-drill.png",
    href: "/beats?genre=drill",
  },
  {
    title: "Afro Beats",
    beatCount: 40,
    imageSrc: "/essentials/category-afrobeat.png",
    href: "/beats?genre=afrobeat",
  },
  {
    title: "R&B",
    beatCount: 32,
    imageSrc: "/essentials/category-rnb.png",
    href: "/beats?genre=rnb",
  },
  {
    title: "Hip Hop",
    beatCount: 30,
    imageSrc: "/essentials/category-hiphop.png",
    href: "/beats?genre=hip-hop",
  },
  {
    title: "Dancehall",
    beatCount: 36,
    imageSrc: "/essentials/category-dancehall.png",
    href: "/beats?genre=dancehall",
  },
];

export async function BrowseByCategorySection() {
  const t = await getTranslations("BrowseByCategory");

  return (
    <Section spacing="lg" ariaLabelledBy="browse-by-category-heading">
      <Container size="wide">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2
              id="browse-by-category-heading"
              className="font-heading text-2xl font-semibold text-foreground md:text-3xl"
            >
              {t("title")}
            </h2>

            <p className="mt-2 text-body-sm text-muted-foreground">
              {t("description")}
            </p>
          </div>

          <Link
            href="/beats"
            className={cn(
              "hidden items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary md:inline-flex group"
            )}
          >
            <span>{t("browseAllBeats")}</span>

            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 md:mt-8 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <CategoryCard
              key={category.title}
              title={category.title}
              beatCount={category.beatCount}
              imageSrc={category.imageSrc}
              href={category.href}
            />
          ))}
        </div>

        <div className="mt-8 flex md:hidden">
          <Link
            href="/beats"
            className={cn(
              "inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary"
            )}
          >
            <span>{t("browseAllBeats")}</span>

            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </Section>
  );
}
