import { Link } from "@/i18n/navigation";

import { ArrowLeft, ShieldAlert } from "lucide-react";

export default function AdminNotFoundPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f6f8f6] px-5 py-10 dark:bg-[#050816]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.14),transparent_40%)]" />

      <div className="relative z-10 max-w-xl text-center">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-[28px] border border-primary/20 bg-primary/10 text-primary">
          <ShieldAlert className="h-12 w-12" />
        </div>

        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-primary">
          Error 404
        </p>

        <h1 className="mt-4 font-heading text-5xl font-semibold text-slate-950 dark:text-white">
          Admin Page Not Found
        </h1>

        <p className="mt-5 text-sm leading-7 text-slate-600 dark:text-white/60">
          The admin page you are looking for does not exist,
          may have been moved, or is restricted.
        </p>

        <div className="mt-8 flex justify-center">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-4 font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            <ArrowLeft className="h-5 w-5" />
            Back to Admin Login
          </Link>
        </div>
      </div>
    </main>
  );
}
