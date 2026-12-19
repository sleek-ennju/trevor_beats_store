"use client";

import Image from "@/components/ui/smart-image";
import { CheckCircle2, FileAudio, Music2, Tag } from "lucide-react";

import type { UploadBeatForm } from "./upload-beat-types";

type UploadBeatReviewProps = {
  form: UploadBeatForm;
};

function formatUSD(value: string) {
  return `$${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function UploadBeatReview({ form }: UploadBeatReviewProps) {
  const coverPreview = form.cover_image
    ? URL.createObjectURL(form.cover_image)
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
          Review Beat
        </h3>

        <p className="mt-1 text-sm text-slate-500 dark:text-white/45">
          Confirm everything before uploading this beat to the store.
        </p>
      </div>

      <section className="overflow-hidden rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-white/[0.035]">
        {coverPreview && (
          <div className="relative h-56 w-full bg-slate-100 dark:bg-white/10">
            <Image
              src={coverPreview}
              alt={form.title}
              fill
              sizes="640px"
              className="object-cover"
            />
          </div>
        )}

        <div className="p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              {form.status}
            </span>

            <span className="rounded-full bg-slate-100 dark:bg-white/10 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-white/55">
              {form.genre}
            </span>

            <span className="rounded-full bg-slate-100 dark:bg-white/10 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-white/55">
              {form.mood}
            </span>
          </div>

          <h4 className="mt-4 font-heading text-2xl font-semibold text-slate-950 dark:text-white">
            {form.title}
          </h4>

          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-white/55">
            {form.description}
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <InfoCard label="Key" value={form.key_signature} />
            <InfoCard label="BPM" value={form.bpm} />
            <InfoCard label="Duration" value={form.duration} />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-white/[0.035] p-5">
        <div className="mb-4 flex items-center gap-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Tag className="h-5 w-5" />
          </div>

          <h4 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
            License Pricing
          </h4>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <InfoCard label="Basic" value={formatUSD(form.licenses.basic)} />
          <InfoCard label="Standard" value={formatUSD(form.licenses.standard)} />
          <InfoCard label="Unlimited" value={formatUSD(form.licenses.unlimited)} />
          <InfoCard label="Exclusive" value={formatUSD(form.licenses.exclusive)} />
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-white/[0.035] p-5">
        <div className="mb-4 flex items-center gap-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FileAudio className="h-5 w-5" />
          </div>

          <h4 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
            Uploaded Files
          </h4>
        </div>

        <div className="space-y-3">
          <FileRow
            label="Preview Audio"
            value={form.audio_preview?.name ?? "Not selected"}
          />

          <FileRow
            label="Licensed MP3 File"
            value={form.audio_file?.name ?? "Not selected"}
          />

          <FileRow
            label="Licensed WAV File"
            value={form.wave_file?.name ?? "Not selected"}
          />

          <FileRow
            label="Stem Files ZIP"
            value={form.stem_file?.name ?? "Not selected"}
          />

          <FileRow
            label="Cover Image"
            value={form.cover_image?.name ?? "Not selected"}
          />
        </div>
      </section>

      <div className="rounded-3xl border border-primary/20 bg-primary/10 p-5">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

          <p className="text-sm leading-6 text-slate-600 dark:text-white/65">
            Once uploaded, this beat will be added to the store with the selected status,
            fixed license prices, and all required customer delivery files.
          </p>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-4">
      <p className="text-xs text-slate-400 dark:text-white/35">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold text-slate-950 dark:text-white">{value}</p>
    </div>
  );
}

function FileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-4">
      <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Music2 className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs text-slate-400 dark:text-white/35">{label}</p>
        <p className="mt-1 truncate text-sm font-semibold text-slate-950 dark:text-white">
          {value}
        </p>
      </div>
    </div>
  );
}