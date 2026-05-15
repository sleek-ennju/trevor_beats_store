"use client";

import Link from "next/link";
import Image from "next/image";
import { useTheme } from "next-themes";
import {
  SiFacebook,
  SiInstagram,
  SiYoutube,
  SiX,
  SiTiktok,
} from "react-icons/si";

import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils/utils";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Beats", href: "/beats" },
  { label: "Services", href: "/services" },
  { label: "Studio Booking", href: "/services/studio-booking" },
  { label: "Promotion", href: "/services/promotion" },
];

const serviceLinks = [
  { label: "Mixing & Mastering", href: "/services/mixing-and-mastering" },
  { label: "Beat Customization", href: "/services/beat-customization" },
  { label: "Vocal Recording", href: "/services/vocal-recording" },
  { label: "Songwriting", href: "/services/songwriting" },
  { label: "Music Promotion", href: "/services/music-promotion" },
];

const connectLinks = [
  { label: "Home", href: "/" },
  { label: "Beats", href: "/beats" },
  { label: "Services", href: "/services" },
  { label: "Studio Booking", href: "/services/studio-booking" },
  { label: "Promotion", href: "/services/promotion" },
];

const socialLinks = [
  { label: "Facebook", href: "https://www.facebook.com/share/1AisxtrpsK/", icon: SiFacebook },
  { label: "Instagram", href: "https://www.instagram.com/trevor_beatss?igsh=cmhmc3Qxb3BubHV0", icon: SiInstagram },
  { label: "YouTube", href: "https://youtube.com/@beatsbytrevor?si=3hbTM5RTfbpGx7-H", icon: SiYoutube },
  { label: "X", href: "https://x.com/Trevorbeatss", icon: SiX },
  { label: "TikTok", href: "https://www.tiktok.com/@trevorbeatss?_r=1&_t=ZS-96NjNpTRtYO", icon: SiTiktok },
];

function FooterLinkGroup({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">
        {title}
      </h3>

      <ul className="mt-5 space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className={cn(
                "relative inline-block text-sm text-muted-foreground transition-colors duration-200 hover:text-primary",
                "after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-primary",
                "after:transition-all after:duration-300 hover:after:w-full"
              )}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const { resolvedTheme } = useTheme();

  const logoSrc =
    resolvedTheme === "dark"
      ? "/essentials/trevor_word_white.png"
      : "/essentials/trevor_word_black.png";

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
                priority
              />

              <p className="mt-4 text-sm text-muted-foreground">
                Premium beats and professional music services for artists ready to stand out.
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

            <FooterLinkGroup title="Quick Links" links={quickLinks} />
            <FooterLinkGroup title="Services" links={serviceLinks} />
            <FooterLinkGroup title="Connect" links={connectLinks} />
          </div>

          <div className="mt-14 border-t border-border pt-6">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Trevor Beats. All rights reserved.
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
}