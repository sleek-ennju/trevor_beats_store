import Link from "next/link";

export default function RootNotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 text-foreground">
      <div className="max-w-lg text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-primary">
          404
        </p>

        <h1 className="mt-4 font-heading text-4xl font-semibold">
          Page not found
        </h1>

        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          The page you are looking for does not exist or may have been moved.
        </p>

        <Link
          href="/en"
          className="mt-6 inline-flex rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}