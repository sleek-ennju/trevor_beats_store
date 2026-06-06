"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  BadgeCheck,
  Check,
  ChevronDown,
  Crown,
  Disc3,
  Music2,
  Rocket,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { motion } from "framer-motion";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/utils";

const LICENSES = [
  {
    key: "basic",
    price: "$50",
    icon: Music2,
    featured: false,
  },
  {
    key: "standard",
    price: "$145",
    icon: Disc3,
    featured: false,
  },
  {
    key: "unlimited",
    price: "$200",
    icon: Rocket,
    featured: true,
  },
  {
    key: "exclusive",
    price: "$1,000",
    icon: Crown,
    featured: false,
  },
] as const;


const COMPARISON_ROWS = [
  {
    key: "mp3File",
    basic: true,
    standard: true,
    unlimited: true,
    exclusive: true,
  },
  {
    key: "wavFile",
    basic: false,
    standard: true,
    unlimited: true,
    exclusive: true,
  },
  {
    key: "stemFiles",
    basic: false,
    standard: false,
    unlimited: true,
    exclusive: true,
  },
  {
    key: "unlimitedStreams",
    basic: false,
    standard: true,
    unlimited: true,
    exclusive: true,
  },
  {
    key: "unlimitedDistribution",
    basic: false,
    standard: false,
    unlimited: true,
    exclusive: true,
  },
  {
    key: "exclusiveOwnership",
    basic: false,
    standard: false,
    unlimited: false,
    exclusive: true,
  },
  {
    key: "removedFromSale",
    basic: false,
    standard: false,
    unlimited: false,
    exclusive: true,
  },
] as const;

export function LicensingPageContent() {
  const t = useTranslations("LicensingPage");

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const trustItems = [
    t("trust.instantDelivery"),
    t("trust.secureLicensing"),
    t("trust.commercialUse"),
    t("trust.keepMasters"),
  ];

  const faqs = [0, 1, 2, 3].map((index) => ({
    question: t(`faq.items.${index}.question`),
    answer: t(`faq.items.${index}.answer`),
  }));

  return (
    <div className="pb-24">
      {/* Hero */}

      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,197,94,0.14),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(34,197,94,0.08),transparent_35%)]" />

        <div className="container relative mx-auto px-4 py-20 md:px-6 md:py-28">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-4xl text-center"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary">
              <Sparkles className="h-4 w-4" />
              {t("badge")}
            </div>

            <h1 className="mt-6 font-heading text-4xl font-semibold leading-tight text-foreground md:text-6xl">
              {t("title")}
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-muted-foreground md:text-base">
              {t("description")}
            </p>

            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {trustItems.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground"
                >
                  <Check className="h-4 w-4 shrink-0 text-primary" />
                  {item}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* License Cards */}

      <section className="container mx-auto px-4 py-20 md:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {t("plansEyebrow")}
          </p>

          <h2 className="mt-3 font-heading text-3xl font-semibold text-foreground md:text-5xl">
            {t("plansTitle")}
          </h2>

          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            {t("plansDescription")}
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-4">
          {LICENSES.map((license) => (
            <LicenseCard
                key={license.key}
                licenseKey={license.key}
                price={license.price}
                icon={license.icon}
                featured={license.featured}
            />
            ))}
        </div>
      </section>

      {/* Comparison */}

      <section className="container mx-auto px-4 md:px-6">
        <div className="overflow-hidden rounded-4xl border border-border bg-card">
          <div className="border-b border-border px-6 py-5">
            <h2 className="font-heading text-2xl font-semibold text-foreground">
              {t("comparison.title")}
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              {t("comparison.description")}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-190">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-6 py-4 text-left text-xs uppercase tracking-[0.14em] text-muted-foreground">
                    {t("comparison.feature")}
                  </th>

                  <th className="px-6 py-4">BASIC</th>
                  <th className="px-6 py-4">STANDARD</th>
                  <th className="px-6 py-4">UNLIMITED</th>
                  <th className="px-6 py-4">EXCLUSIVE</th>
                </tr>
              </thead>

              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.key}
                    className="border-b border-border last:border-none"
                  >
                    <td className="px-6 py-4 text-sm font-medium text-foreground">
                      {t(`comparison.rows.${row.key}`)}
                    </td>

                    <ComparisonCell active={row.basic} />
                    <ComparisonCell active={row.standard} />
                    <ComparisonCell active={row.unlimited} />
                    <ComparisonCell active={row.exclusive} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Producer Rights */}

      <section className="container mx-auto mt-14 px-4 md:px-6">
        <div className="rounded-4xl border border-primary/20 bg-primary/10 p-8">
          <div className="flex gap-5">
            <div className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ShieldCheck className="h-6 w-6" />
            </div>

            <div>
              <h2 className="font-heading text-2xl font-semibold text-foreground">
                {t("producerRights.title")}
              </h2>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
                {t("producerRights.description")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}

      <section className="container mx-auto mt-20 px-4 md:px-6">
        <div className="mx-auto max-w-4xl">
          <h2 className="font-heading text-center text-3xl font-semibold text-foreground">
            {t("faq.title")}
          </h2>

          <div className="mt-8 space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;

              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-3xl border border-border bg-card"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenFaq(isOpen ? null : index)
                    }
                    className="flex w-full items-center justify-between px-5 py-4 text-left"
                  >
                    <span className="font-medium text-foreground">
                      {faq.question}
                    </span>

                    <ChevronDown
                      className={cn(
                        "h-5 w-5 transition-transform",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-border px-5 py-4">
                      <p className="text-sm leading-7 text-muted-foreground">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}

      <section className="container mx-auto mt-20 px-4 md:px-6">
        <div className="rounded-4xl border border-border bg-card p-8 text-center md:p-12">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BadgeCheck className="h-6 w-6" />
          </div>

          <h2 className="mt-5 font-heading text-3xl font-semibold text-foreground">
            {t("cta.title")}
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            {t("cta.description")}
          </p>

          <Link
            href="/beats"
            className="mt-6 inline-flex rounded-2xl bg-primary px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            {t("cta.button")}
          </Link>
        </div>
      </section>
    </div>
  );
}

function LicenseCard({
  licenseKey,
  price,
  icon: Icon,
  featured,
}: {
  licenseKey: "basic" | "standard" | "unlimited" | "exclusive";
  price: string;
  icon: React.ElementType;
  featured: boolean;
}) {
  const t = useTranslations("LicensingPage");

  const features = t.raw(
    `licenses.${licenseKey}.features`
  ) as string[];

  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-4xl border p-6",
        featured
          ? "border-primary/30 bg-primary/5 shadow-[0_0_60px_rgba(34,197,94,0.12)]"
          : "border-border bg-card"
      )}
    >
      {featured && (
        <div className="absolute right-5 top-5">
          <span className="rounded-full bg-primary px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-white">
            {t("mostPopular")}
          </span>
        </div>
      )}

      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>

      <h3 className="mt-5 font-heading text-2xl font-semibold text-foreground">
        {t(`licenses.${licenseKey}.name`)}
      </h3>

      <p className="mt-2 font-heading text-4xl font-semibold text-primary">
        {price}
      </p>

      <p className="mt-3 text-sm leading-7 text-muted-foreground">
        {t(`licenses.${licenseKey}.description`)}
      </p>

      <ul className="mt-6 mb-6 flex-1 space-y-3">
        {features.map((feature) => (
          <li
            key={feature}
            className="flex gap-3 text-sm text-muted-foreground"
          >
            <Check className="mt-1 h-4 w-4 shrink-0 text-primary" />
            {feature}
          </li>
        ))}
      </ul>

      <div className="mt-auto rounded-2xl border border-border bg-background p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          {t("bestFor")}
        </p>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {t(`licenses.${licenseKey}.bestFor`)}
        </p>
      </div>
    </article>
  );
}

function ComparisonCell({ active }: { active: boolean }) {
  return (
    <td className="px-6 py-4 text-center">
      {active ? (
        <Check className="mx-auto h-5 w-5 text-primary" />
      ) : (
        <X className="mx-auto h-5 w-5 text-muted-foreground" />
      )}
    </td>
  );
}