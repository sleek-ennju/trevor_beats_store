"use client";

import Image from "@/components/ui/smart-image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  Disc3,
  Eye,
  Heart,
  Music2,
  PlayCircle,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";

// import { cn } from "@/lib/utils/utils";
import type { AdminSingleBeat } from "@/lib/api/admin-beats-api";

type AdminBeatDetailsDrawerProps = {
  beat: AdminSingleBeat | null;
  loading: boolean;
  onClose: () => void;
};

function formatUSD(value: string | number) {
  return `$${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatBoolean(value: 0 | 1) {
  return value === 1 ? "Yes" : "No";
}

export function AdminBeatDetailsDrawer({
  beat,
  loading,
  onClose,
}: AdminBeatDetailsDrawerProps) {
  return (
    <AnimatePresence>
      {(beat || loading) && (
        <>
          <motion.button
            type="button"
            onClick={onClose}
            className="fixed inset-0 z-80 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label="Close beat details overlay"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-0 top-0 z-90 flex h-dvh w-full max-w-3xl flex-col border-l border-slate-200/90 dark:border-white/10 bg-white/95 shadow-2xl backdrop-blur-2xl dark:bg-[#07100b]/95"
          >
            <div className="flex items-center justify-between border-b border-slate-200/90 dark:border-white/10 px-6 py-5">
              <div>
                <h2 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
                  Beat Details
                </h2>

                <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
                  View beat metadata, licenses, and performance.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 text-slate-600 dark:text-white/60 transition-colors hover:text-primary"
                aria-label="Close beat details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
              {loading ? (
                <div className="flex min-h-104 items-center justify-center">
                  <div className="text-center">
                    <Disc3 className="mx-auto h-8 w-8 animate-spin text-primary" />
                    <p className="mt-4 text-sm text-slate-500 dark:text-white/45">
                      Loading beat details...
                    </p>
                  </div>
                </div>
              ) : beat ? (
                <div className="space-y-6">
                  <section className="grid gap-5 lg:grid-cols-[260px_1fr]">
                    <div className="relative aspect-square overflow-hidden rounded-3xl border border-slate-200/90 dark:border-white/10 bg-slate-100 dark:bg-white/10">
                      <Image
                        src={beat.cover_image_url}
                        alt={beat.title}
                        fill
                        sizes="260px"
                        className="object-cover"
                      />

                      {beat.is_featured === 1 && (
                        <div className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">
                          <Star className="h-3.5 w-3.5 fill-current" />
                          Featured
                        </div>
                      )}
                    </div>

                    <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                          {beat.status}
                        </span>

                        <span className="rounded-full bg-slate-100 dark:bg-white/10 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-white/55">
                          {beat.category}
                        </span>
                      </div>

                      <h1 className="mt-4 font-heading text-3xl font-semibold text-slate-950 dark:text-white">
                        {beat.title}
                      </h1>

                      <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-white/55">
                        {beat.description}
                      </p>

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        <InfoItem label="Genre" value={beat.genre} />
                        <InfoItem label="Mood" value={beat.mood} />
                        <InfoItem label="Key" value={beat.key_signature} />
                        <InfoItem label="BPM" value={String(beat.bpm)} />
                        <InfoItem label="Duration" value={beat.duration} />
                        <InfoItem
                          label="Minimum Price"
                          value={formatUSD(beat.licenses[0]?.price ?? 0)}
                        />
                      </div>
                    </div>
                  </section>

                  <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <MetricCard
                      label="Views"
                      value={beat.view_count}
                      icon={<Eye className="h-5 w-5" />}
                    />

                    <MetricCard
                      label="Plays"
                      value={beat.plays_count}
                      icon={<PlayCircle className="h-5 w-5" />}
                    />

                    <MetricCard
                      label="Likes"
                      value={beat.likes_count}
                      icon={<Heart className="h-5 w-5" />}
                    />

                    <MetricCard
                      label="Sold"
                      value={beat.total_sold}
                      icon={<ShoppingBag className="h-5 w-5" />}
                    />
                  </section>

                  <section className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-5">
                    <div className="mb-5 flex items-center gap-3">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Music2 className="h-5 w-5" />
                      </div>

                      <div>
                        <h2 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
                          Beat Files
                        </h2>

                        <p className="text-xs text-slate-500 dark:text-white/40">
                          Preview, delivery, WAV, stems, and artwork files.
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-3">
                      <FileLink label="Preview MP3" href={beat.audio_preview_url} />
                      <FileLink label="Licensed WAV File" href={beat.wave_file_url} />

                      {"audio_file_url" in beat && typeof beat.audio_file_url === "string" && (
                        <FileLink label="Licensed MP3 File" href={beat.audio_file_url} />
                      )}

                      {"stems_file_url" in beat && typeof beat.stems_file_url === "string" && (
                        <FileLink label="Stem Files ZIP" href={beat.stems_file_url} />
                      )}

                      <FileLink label="Cover Image" href={beat.cover_image_url} />
                    </div>
                  </section>

                  <section className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-5">
                    <div className="mb-5 flex items-center gap-3">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Activity className="h-5 w-5" />
                      </div>

                      <div>
                        <h2 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
                          Licenses
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-white/40">
                          {beat.available_license_count} available licenses
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-3">
                      {beat.licenses.map((license) => (
                        <article
                          key={license.uuid}
                          className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-4"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h3 className="font-semibold text-slate-950 dark:text-white">
                                {license.display_name}
                              </h3>

                              <p className="mt-1 text-xs uppercase tracking-[0.12em] text-slate-400 dark:text-white/35">
                                {license.license_tier}
                              </p>
                            </div>

                            <p className="text-lg font-semibold text-primary">
                              {formatUSD(license.price)}
                            </p>
                          </div>

                          <div className="mt-4 grid gap-3 text-xs text-slate-500 dark:text-white/50 sm:grid-cols-2">
                            <span>
                              Downloads:{" "}
                              {license.max_downloads ?? "Unlimited"}
                            </span>
                            <span>
                              Streams: {license.max_streams ?? "Unlimited"}
                            </span>
                            <span>
                              Commercial: {formatBoolean(license.commercial_use)}
                            </span>
                            <span>
                              Exclusive: {formatBoolean(license.exclusive_rights)}
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                </div>
              ) : null}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-4">
      <p className="text-xs text-slate-400 dark:text-white/35">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold text-slate-950 dark:text-white">{value}</p>
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <article className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-white/45">{label}</p>
          <h3 className="mt-2 font-heading text-3xl font-semibold text-slate-950 dark:text-white">
            {value}
          </h3>
        </div>

        <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          {icon}
        </div>
      </div>
    </article>
  );
}

function FileLink({ label, href }: { label: string; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-4 py-3 text-sm text-slate-600 dark:text-white/60 transition-colors hover:text-primary"
    >
      <span>{label}</span>
      <span>Open</span>
    </a>
  );
}
