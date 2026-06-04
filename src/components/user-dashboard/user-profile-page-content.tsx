"use client";

import { Mail, ShieldCheck, User } from "lucide-react";

import { useAuthStore } from "@/store/auth-store";

export function UserProfilePageContent() {
  const user = useAuthStore((state) => state.user);

  const username = user?.username || "Customer";
  const email = user?.email || "No email available";
  const initials = username.slice(0, 2).toUpperCase();

  return (
    <div className="space-y-6 pb-16">
      <section className="rounded-4xl border border-border bg-card/80 p-6 shadow-sm md:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
          Profile
        </p>

        <h1 className="mt-3 font-heading text-3xl font-semibold text-foreground md:text-4xl">
          Account Profile
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
          View your customer account details connected to Trevor Beats.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-4xl border border-border bg-card/80 p-6 text-center shadow-sm">
          <div className="mx-auto inline-flex h-24 w-24 items-center justify-center rounded-3xl bg-primary/10 font-heading text-3xl font-semibold text-primary ring-1 ring-primary/20">
            {initials}
          </div>

          <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            {username}
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">{email}</p>

          <div className="mt-5 inline-flex rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary">
            Customer Account
          </div>
        </div>

        <div className="rounded-4xl border border-border bg-card/80 p-6 shadow-sm">
          <h2 className="font-heading text-xl font-semibold text-foreground">
            Account Details
          </h2>

          <div className="mt-5 grid gap-4">
            <ProfileInfo
              icon={User}
              label="Username"
              value={username}
            />

            <ProfileInfo
              icon={Mail}
              label="Email Address"
              value={email}
            />

            <ProfileInfo
              icon={ShieldCheck}
              label="Account Status"
              value={user?.status || "Active"}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function ProfileInfo({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-background p-4">
      <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0">
        <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
          {label}
        </p>

        <p className="mt-1 truncate font-semibold text-foreground">
          {value}
        </p>
      </div>
    </div>
  );
}