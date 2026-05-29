"use client";

import {
  FileAudio,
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
        <h3 className="font-heading text-xl font-semibold text-white">
          Beat Files
        </h3>

        <p className="mt-1 text-sm text-white/45">
          Upload the preview MP3 and master WAV file.
        </p>
      </div>

      <FileUploadCard
        title="Preview Audio"
        description="This MP3 is what customers will preview before purchase."
        accepted="audio/mpeg,audio/mp3"
        icon={<Music2 className="h-5 w-5" />}
        fileName={form.audio_preview?.name}
        onFileSelect={(file) =>
          updateForm("audio_preview", file)
        }
      />

      <FileUploadCard
        title="Wave File"
        description="The full WAV file delivered after purchase."
        accepted=".wav,audio/wav"
        icon={<FileAudio className="h-5 w-5" />}
        fileName={form.wave_file?.name}
        onFileSelect={(file) =>
          updateForm("wave_file", file)
        }
      />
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
    <label className="group block cursor-pointer rounded-3xl border border-white/10 bg-white/[0.035] p-5 transition-colors hover:border-primary/30">
      <input
        type="file"
        accept={accepted}
        className="hidden"
        onChange={(event) =>
          onFileSelect(event.target.files?.[0] ?? null)
        }
      />

      <div className="flex items-start gap-4">
        <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="font-heading text-lg font-semibold text-white">
            {title}
          </h4>

          <p className="mt-1 text-sm leading-6 text-white/45">
            {description}
          </p>

          {fileName ? (
            <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3">
              <p className="truncate text-sm font-medium text-primary">
                ✓ {fileName}
              </p>
            </div>
          ) : (
            <div className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/55">
              <UploadCloud className="h-4 w-4" />
              Click to select file
            </div>
          )}
        </div>
      </div>
    </label>
  );
}