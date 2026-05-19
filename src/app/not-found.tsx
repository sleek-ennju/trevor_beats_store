import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

export default function NotFound() {
  return (
    <Section spacing="xl" ariaLabelledBy="not-found-heading">
      <Container size="narrow">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <p className="text-body-sm font-medium uppercase tracking-[0.18em] text-primary">
            404 Error
          </p>

          <h1
            id="not-found-heading"
            className="mt-4 font-heading text-4xl font-semibold text-foreground md:text-5xl"
          >
            Page not found
          </h1>

          <p className="mt-4 text-body-md text-muted-foreground">
            The page you’re looking for does not exist or may have been moved.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link href="/">
              <Button>Back to home</Button>
            </Link>

            <Link href="/beats">
              <Button variant="outline">Browse beats</Button>
            </Link>
          </div>
        </div>
      </Container>
    </Section>
  );
}
