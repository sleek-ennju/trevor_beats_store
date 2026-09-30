"use client";

import {
  FileArchive,
  FileAudio,
  ImageIcon,
  Music2,
  UploadCloud,
} from "lucide-react";

import type { UploadBeatForm } from "./upload-beat-types";

type UploadBeatStepFilesProps = {
  form: UploadBeatForm;
  updateForm: <K extends keyof UploadBeatForm>(
    key: K,
    value: UploadBeatForm[K]
  ) => void;
};

export function UploadBeatStepFiles({
  form,
  updateForm,
}: UploadBeatStepFilesProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
          Beat Files
        </h3>

        <p className="mt-1 text-sm text-slate-500 dark:text-white/45">
          Upload all files required for previews, customer downloads, and license delivery.
        </p>
      </div>

      <div className="grid gap-4">
        <FileUploadCard
          title="Preview Audio"
          description="Watermarked MP3 preview customers hear before purchase."
          accepted="audio/mpeg,audio/mp3,.mp3"
          icon={<Music2 className="h-5 w-5" />}
          fileName={form.audio_preview?.name}
          onFileSelect={(file) => updateForm("audio_preview", file)}
        />

        <FileUploadCard
          title="Licensed MP3 File"
          description="MP3 file delivered to Basic License customers."
          accepted="audio/mpeg,audio/mp3,.mp3"
          icon={<FileAudio className="h-5 w-5" />}
          fileName={form.audio_file?.name}
          onFileSelect={(file) => updateForm("audio_file", file)}
        />

        <FileUploadCard
          title="Licensed WAV File"
          description="High-quality WAV master delivered to Standard, Unlimited, and Exclusive customers."
          accepted=".wav,audio/wav,audio/x-wav"
          icon={<FileAudio className="h-5 w-5" />}
          fileName={form.wave_file?.name}
          onFileSelect={(file) => updateForm("wave_file", file)}
        />

        <FileUploadCard
          title="Stem Files ZIP"
          description="ZIP file containing stems for Unlimited and Exclusive customers."
          accepted=".zip,application/zip,application/x-zip-compressed"
          icon={<FileArchive className="h-5 w-5" />}
          fileName={form.stem_file?.name}
          onFileSelect={(file) => updateForm("stem_file", file)}
        />

        <FileUploadCard
          title="Cover Artwork"
          description="Beat cover image shown across the store."
          accepted="image/*"
          icon={<ImageIcon className="h-5 w-5" />}
          fileName={form.cover_image?.name}
          onFileSelect={(file) => updateForm("cover_image", file)}
        />
      </div>
    </div>
  );
}

type FileUploadCardProps = {
  title: string;
  description: string;
  accepted: string;
  fileName?: string;
  icon: React.ReactNode;
  onFileSelect: (file: File | null) => void;
};

function FileUploadCard({
  title,
  description,
  accepted,
  fileName,
  icon,
  onFileSelect,
}: FileUploadCardProps) {
  return (
    <label className="group block cursor-pointer rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-white/[0.035] p-5 transition-colors hover:border-primary/30">
      <input
        type="file"
        accept={accepted}
        className="hidden"
        onChange={(event) => onFileSelect(event.target.files?.[0] ?? null)}
      />

      <div className="flex items-start gap-4">
        <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
            {title}
          </h4>

          <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-white/45">
            {description}
          </p>

          {fileName ? (
            <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3">
              <p className="truncate text-sm font-medium text-primary">
                ✓ {fileName}
              </p>
            </div>
          ) : (
            <div className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-4 py-3 text-sm text-slate-600 dark:text-white/55">
              <UploadCloud className="h-4 w-4" />
              Click to select file
            </div>
          )}
        </div>
      </div>
    </label>
  );
}