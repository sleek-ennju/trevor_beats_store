"use client";

import Image from "@/components/ui/smart-image";
import { Link } from "@/i18n/navigation";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import {
  SiFacebook,
  SiInstagram,
  SiYoutube,
  SiX,
  SiTiktok,
} from "react-icons/si";

import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils/utils";
import { openCookieSettings } from "@/lib/analytics/consent";

const quickLinks = [
  { labelKey: "home", href: "/" },
  { labelKey: "beats", href: "/beats" },
  { labelKey: "works", href: "/works" },
  { labelKey: "services", href: "/services" },
  { labelKey: "studioBooking", href: "/services/studio-booking" },
  { labelKey: "musicPromotion", href: "/services/music-promotion" },
] as const;

const serviceLinks = [
  { labelKey: "mixingMastering", href: "/services/mixing-and-mastering" },
  { labelKey: "beatCustomization", href: "/services/beat-customization" },
  { labelKey: "studioBooking", href: "/services/studio-booking" },
  { labelKey: "songwriting", href: "/services/songwriting" },
  { labelKey: "musicPromotion", href: "/services/music-promotion" },
] as const;

const supportLinks = [
  { labelKey: "licenseRules", href: "/licensing" },
  
] as const;

const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/1AisxtrpsK/",
    icon: SiFacebook,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/trevor_beatss?igsh=cmhmc3Qxb3BubHV0",
    icon: SiInstagram,
  },
  {
    label: "YouTube",
    href: "https://youtube.com/@beatsbytrevor?si=3hbTM5RTfbpGx7-H",
    icon: SiYoutube,
  },
  { label: "X", href: "https://x.com/Trevorbeatss", icon: SiX },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@trevorbeatss?_r=1&_t=ZS-96NjNpTRtYO",
    icon: SiTiktok,
  },
];

type FooterLink = {
  labelKey: string;
  href: string;
};

function FooterLinkGroup({
  title,
  links,
}: {
  title: string;
  links: readonly FooterLink[];
}) {
  const t = useTranslations("Footer");

  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">
        {title}
      </h3>

      <ul className="mt-5 space-y-2.5">
        {links.map((link) => (
          <li key={link.labelKey}>
            <Link
              href={link.href}
              className={cn(
                "relative inline-block text-sm text-muted-foreground transition-colors duration-200 hover:text-primary",
                "after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-primary",
                "after:transition-all after:duration-300 hover:after:w-full"
              )}
            >
              {t(link.labelKey)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const t = useTranslations("Footer");
  const { resolvedTheme } = useTheme();

  const logoSrc =
    resolvedTheme === "light"
      ? "/essentials/trevor_word_black.png"
      : "/essentials/trevor_word_white.png";

  return (
    <footer className="border-t border-border bg-background">
      <Container size="wide">
        <div className="py-12 md:py-16">
          <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-[1.2fr_0.9fr_1fr_1fr] xl:gap-12">
            <div className="max-w-[18rem]">
              <Image
                src={logoSrc}
                alt="Trevor Beats"
                width={160}
                height={50}
                className="mb-2 h-auto w-35 md:w-40"
              />

              <p className="mt-4 text-sm text-muted-foreground">
                {t("description")}
              </p>

              <div className="mt-7 flex items-center gap-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.label}
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full",
                        "border border-border bg-card text-foreground/80",
                        "transition-all duration-300 ease-out",
                        "hover:-translate-y-0.5 hover:scale-105",
                        "hover:border-primary/40 hover:text-primary",
                        "hover:shadow-[0_0_18px_rgba(34,197,94,0.25)]"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            </div>

            <FooterLinkGroup title={t("quickLinks")} links={quickLinks} />
            <FooterLinkGroup title={t("servicesTitle")} links={serviceLinks} />
            <FooterLinkGroup title={t("supportTitle")} links={supportLinks} />
          </div>

          <div className="mt-14 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {t("copyright", { year: new Date().getFullYear() })}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
              <span>{t("builtBy")}</span>
              <a
              href="https://codewithsleek.com"
              className="group inline-flex min-h-11 w-fit items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              <Image
                src="/essentials/codewithsleek-mark.png"
                alt=""
                width={22}
                height={22}
                className="size-[22px] object-contain brightness-0 opacity-70 dark:invert"
              />
              <span className="font-semibold"><span className="font-bold">CODE</span>withSleek</span>
              <span aria-hidden="true" className="opacity-60 group-hover:opacity-100">↗</span>
              </a>
              <span>{t("creditAnd")}</span>
              <a
                href="https://hackharik-portfolio.vercel.app/"
                className="group inline-flex min-h-11 items-center gap-2 rounded-md font-semibold transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                HackHarik
                <span aria-hidden="true" className="opacity-60 group-hover:opacity-100">↗</span>
              </a>
            </div>
            <button
              type="button"
              onClick={openCookieSettings}
              className="w-fit text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              {t("cookieSettings")}
            </button>
          </div>
        </div>
      </Container>
    </footer>
  );
}
