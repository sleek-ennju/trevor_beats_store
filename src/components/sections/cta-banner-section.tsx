import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/utils/utils";

export function CtaBannerSection() {
  return (
    <Section spacing="xl" className="pt-0" ariaLabelledBy="cta-banner-heading">
      <Container size="wide">
        <div
          className={cn(
            "relative overflow-hidden rounded-4xl border border-white/8",
            "bg-black"
          )}
        >
          <div className="absolute inset-0">
            <Image
              src="/essentials/cta-studio-bg.jpg"
              alt=""
              fill
              className="object-cover"
              sizes="100vw"
            />
          </div>

          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,10,10,0.72)_0%,rgba(13,13,13,0.38)_42%,rgba(13,13,13,0.12)_100%)] dark:bg-[linear-gradient(90deg,rgba(10,10,10,0.72)_0%,rgba(13,13,13,0.38)_42%,rgba(13,13,13,0.12)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_left,rgba(30,166,84,0.22),transparent_42%)]" />

          <div className="relative z-10 px-6 py-12 sm:px-10 sm:py-14 md:px-12 md:py-16 lg:px-16 lg:py-20">
            <div className="max-w-md">
              <h2
                id="cta-banner-heading"
                className="font-heading text-3xl font-semibold text-white md:text-4xl"
              >
                Your Next Hit Starts Here
              </h2>

              <p className="mt-4 max-w-[30ch] text-body-md text-white/80">
                Browse premium beats, choose your style, and start creating your next track today.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/beats">
                  <Button className="min-w-42">Browse Beats</Button>
                </Link>

                <Link href="/booking">
                  <Button
                    variant="outline"
                    className="min-w-42 border-white/35 bg-transparent text-white hover:bg-white/10 hover:text-white"
                  >
                    Book a Session
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}