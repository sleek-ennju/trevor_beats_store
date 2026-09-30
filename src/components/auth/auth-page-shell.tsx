import type { ReactNode } from "react";

type AuthPageShellProps = {
  children: ReactNode;
};

export function AuthPageShell({ children }: AuthPageShellProps) {
  return (
    <main className="relative isolate -mb-36 flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10 md:-mb-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(circle_at_12%_18%,rgba(34,197,94,0.15),transparent_34%),radial-gradient(circle_at_88%_78%,rgba(16,185,129,0.12),transparent_32%),linear-gradient(135deg,rgba(34,197,94,0.035),transparent_42%,rgba(34,197,94,0.04))] dark:bg-[radial-gradient(circle_at_12%_18%,rgba(34,197,94,0.17),transparent_34%),radial-gradient(circle_at_88%_78%,rgba(16,185,129,0.12),transparent_32%),linear-gradient(135deg,rgba(34,197,94,0.04),transparent_42%,rgba(34,197,94,0.035))]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.055] dark:opacity-[0.075]"
        style={{
          backgroundImage:
            "radial-gradient(circle, currentColor 0.7px, transparent 0.8px)",
          backgroundSize: "22px 22px",
        }}
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 1600 900"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full text-primary opacity-[0.09] dark:opacity-[0.12]"
      >
        <path
          d="M-90 535 C70 535 80 398 176 398 S288 664 394 664 502 304 610 304 716 574 824 574 932 414 1040 414 1148 616 1256 616 1364 354 1472 354 1540 470 1690 470"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M-100 570 C70 570 94 455 188 455 S292 610 400 610 508 365 616 365 724 528 832 528 940 458 1048 458 1156 558 1264 558 1372 414 1480 414 1568 500 1700 500"
          fill="none"
          stroke="currentColor"
          strokeDasharray="4 12"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[38rem] w-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.055] blur-3xl dark:bg-primary/[0.07]"
      />

      <div className="relative w-full max-w-md">{children}</div>
    </main>
  );
}
