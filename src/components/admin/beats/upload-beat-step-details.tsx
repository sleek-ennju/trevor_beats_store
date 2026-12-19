"use client";

import Image from "@/components/ui/smart-image";
import { ImagePlus } from "lucide-react";

import type { UploadBeatForm } from "./upload-beat-types";
import { BEAT_GENRES, BEAT_MOODS, KEY_SIGNATURES } from "./upload-beat-options";

type UploadBeatStepDetailsProps = {
  form: UploadBeatForm;
  updateForm: <K extends keyof UploadBeatForm>(
    key: K,
    value: UploadBeatForm[K]
  ) => void;
};

export function UploadBeatStepDetails({
  form,
  updateForm,
}: UploadBeatStepDetailsProps) {
  const coverPreview = form.cover_image
    ? URL.createObjectURL(form.cover_image)
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
          Beat Details
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-white/45">
          Add the basic information customers will see in the store.
        </p>
      </div>

      <label className="group flex cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200/90 dark:border-white/10 bg-white dark:bg-white/[0.035] p-5 text-center transition-colors hover:border-primary/40">
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            updateForm("cover_image", file);
          }}
        />

        {coverPreview ? (
          <div className="relative h-48 w-full overflow-hidden rounded-2xl">
            <Image
              src={coverPreview}
              alt="Cover preview"
              fill
              className="object-cover"
              sizes="640px"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center py-8">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ImagePlus className="h-6 w-6" />
            </div>

            <p className="text-sm font-semibold text-slate-950 dark:text-white">
              Upload cover image
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
              PNG, JPG, or WEBP recommended
            </p>
          </div>
        )}
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <Field
          label="Beat Title"
          value={form.title}
          placeholder="e.g. Dark Trap Beat"
          onChange={(value) => updateForm("title", value)}
        />

        <div>
            <label className="text-sm font-medium text-slate-600 dark:text-white/65">
                Genre
            </label>

            <select
                value={form.genre}
                onChange={(event) => {
                const value = event.target.value;

                updateForm("genre", value);

                // category mirrors genre
                updateForm("category", value);
                }}
                className="mt-2 h-12 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
            >
                <option value="">Select genre</option>

                {BEAT_GENRES.map((genre) => (
                <option key={genre} value={genre}>
                    {genre}
                </option>
                ))}
            </select>
        </div>

        <div>
            <label className="text-sm font-medium text-slate-600 dark:text-white/65">
                Mood
            </label>

            <select
                value={form.mood}
                onChange={(event) =>
                updateForm("mood", event.target.value)
                }
                className="mt-2 h-12 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
            >
                <option value="">Select mood</option>

                {BEAT_MOODS.map((mood) => (
                <option key={mood} value={mood}>
                    {mood}
                </option>
                ))}
            </select>
        </div>

        <div>
            <label className="text-sm font-medium text-slate-600 dark:text-white/65">
                Key Signature
            </label>

            <select
                value={form.key_signature}
                onChange={(event) =>
                updateForm("key_signature", event.target.value)
                }
                className="mt-2 h-12 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
            >
                <option value="">Select key</option>

                {KEY_SIGNATURES.map((key) => (
                <option key={key} value={key}>
                    {key}
                </option>
                ))}
            </select>
        </div>

        <Field
          label="BPM"
          value={form.bpm}
          placeholder="e.g. 140"
          onChange={(value) => updateForm("bpm", value)}
        />

        {/* <Field
          label="Duration"
          value={form.duration}
          placeholder="e.g. 03:45"
          onChange={(value) => updateForm("duration", value)}
        /> */}

        <div>
          <label className="text-sm font-medium text-slate-600 dark:text-white/65">Status</label>

          <select
            value={form.status}
            onChange={(event) =>
              updateForm(
                "status",
                event.target.value as UploadBeatForm["status"]
              )
            }
            className="mt-2 h-12 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="deactivate">Deactivate</option>
          </select>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-slate-600 dark:text-white/65">
          Description
        </label>

        <textarea
          value={form.description}
          onChange={(event) => updateForm("description", event.target.value)}
          placeholder="Describe the sound, vibe, instruments, and best use case..."
          rows={5}
          className="mt-2 w-full resize-none rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 px-4 py-3 text-sm leading-6 text-slate-950 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-white/30 focus:border-primary/50"
        />
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="text-sm font-medium text-slate-600 dark:text-white/65">{label}</label>

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 h-12 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 px-4 text-sm text-slate-950 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-white/30 focus:border-primary/50"
      />
    </div>
  );
}