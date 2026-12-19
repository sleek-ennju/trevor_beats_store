"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Image from "@/components/ui/smart-image";
import {
  Disc3,
  Edit3,
  Eye,
  Loader2,
  Music2,
  PlayCircle,
  Plus,
  Search,
  ShoppingCart,
  Star,
  // SlidersHorizontal,
} from "lucide-react";

import { cn } from "@/lib/utils/utils";
import {
  getAdminBeats,
  getAdminBeatStats,
  getAdminSingleBeat,
  searchAdminBeats,
  type AdminBeat,
  type AdminBeatStatus,
  type AdminBeatStatsData,
  type AdminSingleBeat,
  updateAdminBeat,
  createAdminBeat,
} from "@/lib/api/admin-beats-api";

// wasabi
import {
  abortMultipartUpload,
  completeMultipartUpload,
  createMultipartUpload,
  getPresignedMultipartPartUrl,
  type UploadedMultipartPart,
} from "@/lib/api/admin-beats-api";

import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { ADMIN_SESSION_EXPIRED_EVENT } from "@/lib/auth/admin-session-recovery";
import { AdminBeatDetailsDrawer } from "@/components/admin/beats/admin-beat-details-drawer";
import { AdminBeatRowActions } from "./admin-beat-row-actions";
import { UploadBeatDrawer } from "./upload-beat-drawer";

import {
  FIXED_BEAT_LICENSE_PRICES,
  initialUploadBeatForm,
  type UploadBeatForm,
} from "@/components/admin/beats/upload-beat-types";
import { UploadBeatStepDetails } from "@/components/admin/beats/upload-beat-step-details";
import { UploadBeatStepPricing } from "@/components/admin/beats/upload-beat-step-pricing";
import { UploadBeatStepFiles } from "@/components/admin/beats/upload-beat-step-files";
import { UploadBeatReview } from "@/components/admin/beats/upload-beat-review";


const DEFAULT_LIMIT = 5;
const CHUNK_SIZE = 10 * 1024 * 1024;
const CONCURRENCY = 8;

function formatUSD(value: string | number) {
  return `$${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatStatus(status: AdminBeatStatus) {
  if (status === "active") return "Active";
  if (status === "inactive") return "Inactive";
  if (status === "draft") return "Draft";

  return status;
}

function formatAudioDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}

function getAudioDuration(file: File) {
  return new Promise<string>((resolve, reject) => {
    const audio = document.createElement("audio");
    const objectUrl = URL.createObjectURL(file);

    audio.preload = "metadata";

    audio.onloadedmetadata = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(formatAudioDuration(audio.duration));
    };

    audio.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read audio duration"));
    };

    audio.src = objectUrl;
  });
}

type BeatWasabiField =
  | "audio_preview"
  | "audio_file"
  | "wave_file"
  | "stem_file";

type BeatUploadProgress = Record<BeatWasabiField, number>;

const beatUploadPurposeMap: Record<
  BeatWasabiField,
  "watermark_audio" | "beats" | "waves" | "stem_zip"
> = {
  audio_preview: "watermark_audio",
  audio_file: "beats",
  wave_file: "waves",
  stem_file: "stem_zip",
};

const getInitialBeatUploadProgress = (): BeatUploadProgress => ({
  audio_preview: 0,
  audio_file: 0,
  wave_file: 0,
  stem_file: 0,
});

const ADMIN_BEAT_DRAFT_KEY = "trevorbeats-admin-beat-draft";

type StoredBeatDraft = {
  step: number;
  mode: "create" | "edit";
  editingBeatUuid: string | null;
  form: UploadBeatForm;
};

export function AdminBeatsPageContent() {
  const token = useAdminAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);

  const [beats, setBeats] = useState<AdminBeat[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedBeat, setSelectedBeat] = useState<AdminSingleBeat | null>(null);
  const [loadingSingleBeat, setLoadingSingleBeat] = useState(false);

  const [beatStats, setBeatStats] = useState<AdminBeatStatsData["data"] | null>(null);
  const [creatingBeat, setCreatingBeat] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [featuredFilter, setFeaturedFilter] = useState("");

  const [uploadDrawerOpen, setUploadDrawerOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingBeatUuid, setEditingBeatUuid] = useState<string | null>(null);

  const [beatUploadWasabiProgress, setBeatUploadWasabiProgress] = useState<BeatUploadProgress>(getInitialBeatUploadProgress());
  

  const [uploadForm, setUploadForm] = useState<UploadBeatForm>(initialUploadBeatForm);

  useEffect(() => {
    const storedDraft = sessionStorage.getItem(ADMIN_BEAT_DRAFT_KEY);
    if (!storedDraft) return;

    try {
      const draft = JSON.parse(storedDraft) as StoredBeatDraft;
      setCurrentStep(draft.step);
      setFormMode(draft.mode);
      setEditingBeatUuid(draft.editingBeatUuid);
      setUploadForm(draft.form);
      setUploadDrawerOpen(true);
    } catch {
      // Ignore malformed recovery data and continue with a clean form.
    } finally {
      sessionStorage.removeItem(ADMIN_BEAT_DRAFT_KEY);
    }
  }, []);

  useEffect(() => {
    const saveBeatDraft = () => {
      if (!uploadDrawerOpen) return;

      const draft: StoredBeatDraft = {
        step: currentStep,
        mode: formMode,
        editingBeatUuid,
        form: {
          ...uploadForm,
          cover_image: null,
          audio_preview: null,
          audio_file: null,
          wave_file: null,
          stem_file: null,
        },
      };

      sessionStorage.setItem(ADMIN_BEAT_DRAFT_KEY, JSON.stringify(draft));
    };

    window.addEventListener(ADMIN_SESSION_EXPIRED_EVENT, saveBeatDraft);

    return () => {
      window.removeEventListener(ADMIN_SESSION_EXPIRED_EVENT, saveBeatDraft);
    };
  }, [
    currentStep,
    editingBeatUuid,
    formMode,
    uploadDrawerOpen,
    uploadForm,
  ]);

  const updateUploadForm = <K extends keyof UploadBeatForm>(
    key: K,
    value: UploadBeatForm[K]
  ) => {
    setUploadForm((prev) => ({
      ...prev,
      [key]: value,
    }));

    if (
      (key === "audio_preview" || key === "audio_file") &&
      value instanceof File
    ) {
      getAudioDuration(value)
        .then((duration) => {
          setUploadForm((prev) => ({
            ...prev,
            duration,
          }));
        })
        .catch(() => {
          showToast("Could not read audio duration automatically");
        });
    }
  };

  const updateUploadLicenses = (
    tier: keyof UploadBeatForm["licenses"],
    value: string
  ) => {
    setUploadForm((prev) => ({
      ...prev,
      licenses: {
        ...prev.licenses,
        [tier]: value,
      },
    }));
  };

  function createFileChunks(file: File) {
    const chunks: Blob[] = [];

    let start = 0;

    while (start < file.size) {
      chunks.push(
        file.slice(start, start + CHUNK_SIZE)
      );

      start += CHUNK_SIZE;
    }

    return chunks;
  }

  function uploadChunkToWasabi({
    url,
    chunk,
    onProgress,
  }: {
    url: string;
    chunk: Blob;
    onProgress: (loaded: number) => void;
  }) {
    return new Promise<string>((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.open("PUT", url);

      xhr.upload.onprogress = (event) => {
        if (!event.lengthComputable) return;

        onProgress(event.loaded);
      };

      xhr.onload = () => {
        if (xhr.status < 200 || xhr.status >= 300) {
          reject(new Error("Could not upload chunk"));
          return;
        }

        const etag =
          xhr.getResponseHeader("ETag") ??
          xhr.getResponseHeader("etag");

        if (!etag) {
          reject(new Error("Missing ETag"));
          return;
        }

        resolve(etag.replaceAll('"', ""));
      };

      xhr.onerror = () => {
        reject(new Error("Chunk upload failed"));
      };

      xhr.send(chunk);
    });
  }

  async function uploadBeatFileToWasabi({
    token,
    field,
    file,
    onProgress,
  }: {
    token: string;
    field: BeatWasabiField;
    file: File;
    onProgress: (
      field: BeatWasabiField,
      progress: number
    ) => void;
  }) {
    let uploadId = "";
    let fileKey = "";
    let bucket = "";

    try {
      const createResponse =
        await createMultipartUpload(token, {
          fileName: file.name,
          fileType:
            file.type || "application/octet-stream",
          uploadPurpose:
            beatUploadPurposeMap[field],
        });

      uploadId = createResponse.data.uploadId;
      fileKey = createResponse.data.fileKey;
      bucket = createResponse.data.bucket;

      const chunks = createFileChunks(file);

      const uploadedParts: UploadedMultipartPart[] = [];

      const loadedByPart = new Map<number, number>();

      const updateProgress = () => {
        const loaded = Array.from(
          loadedByPart.values()
        ).reduce((sum, value) => sum + value, 0);

        const progress = Math.round(
          (loaded / file.size) * 100
        );

        onProgress(field, progress);
      };

      let nextIndex = 0;

      async function worker() {
        while (nextIndex < chunks.length) {
          const chunkIndex = nextIndex++;

          const partNumber = chunkIndex + 1;

          const chunk = chunks[chunkIndex];

          const partResponse =
            await getPresignedMultipartPartUrl(
              token,
              {
                uploadId,
                fileKey,
                bucket,
                partNumber,
              }
            );

          const etag =
            await uploadChunkToWasabi({
              url: partResponse.data.url,
              chunk,
              onProgress: (loaded) => {
                loadedByPart.set(
                  partNumber,
                  loaded
                );

                updateProgress();
              },
            });

          uploadedParts.push({
            PartNumber: partNumber,
            ETag: etag,
          });

          loadedByPart.set(
            partNumber,
            chunk.size
          );

          updateProgress();
        }
      }

      await Promise.all(
        Array.from(
          {
            length: Math.min(
              CONCURRENCY,
              chunks.length
            ),
          },
          () => worker()
        )
      );

      await completeMultipartUpload(token, {
        uploadId,
        fileKey,
        bucket,
        parts: uploadedParts.sort(
          (a, b) =>
            a.PartNumber - b.PartNumber
        ),
      });

      onProgress(field, 100);

      return {
        field,
        fileKey,
      };
    } catch (error) {
      if (
        uploadId &&
        fileKey &&
        bucket
      ) {
        await abortMultipartUpload(
          token,
          {
            uploadId,
            fileKey,
            bucket,
          }
        ).catch(() => undefined);
      }

      throw error;
    }
  }

  const fetchBeats = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);

      const searchQuery = search.trim();

      const beatsRequest = searchQuery
        ? searchAdminBeats(token, {
            page,
            limit,
            query: searchQuery,
          })
        : getAdminBeats(token, {
            page,
            limit,
            status: status || undefined,
            isfeatured: featuredFilter || undefined,
          });

      const [beatsResponse, statsResponse] = await Promise.all([
        beatsRequest,
        getAdminBeatStats(token),
      ]);

      setBeats(beatsResponse.data.data);
      setTotal(beatsResponse.data.pagination.total);
      setTotalPages(beatsResponse.data.pagination.total_pages);
      setBeatStats(statsResponse.data.data);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not load beats";

      showToast(message);
    } finally {
      setLoading(false);
    }
  }, [token, page, limit, status, search, featuredFilter, showToast]);

  const fetchBeatStats = useCallback(async () => {
    if (!token) return;

    try {
      const response = await getAdminBeatStats(token);
      setBeatStats(response.data.data);
    } catch (error) {
      console.error("Failed to load beat stats:", error);
    }
  }, [token]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchBeats();
    }, 350);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [fetchBeats]);

  const stats = useMemo(
    () => [
      {
        label: "Total Sales",
        value: String(beatStats?.sales.total_licenses_sold ?? 0),
        icon: ShoppingCart,
      },
      {
        label: "Total Plays",
        value: String(beatStats?.engagement.total_plays ?? 0),
        icon: PlayCircle,
      },
      {
        label: "License Options",
        value: String(beatStats?.licenses.total ?? 0),
        icon: Disc3,
      },
    ],
    [beatStats]
  );

  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);

  const handleViewBeat = async (beatUuid: string) => {
    if (!token) return;

    try {
      setLoadingSingleBeat(true);
      setSelectedBeat(null);

      const response = await getAdminSingleBeat(token, beatUuid);

      setSelectedBeat(response.data.data);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not load beat details";

      showToast(message);
    } finally {
      setLoadingSingleBeat(false);
    }
  };

  const validateCurrentStep = () => {
    if (currentStep === 1) {
      if (formMode === "create" && !uploadForm.cover_image) {
        return "Please upload a cover image";
      }
      if (!uploadForm.title.trim()) return "Please enter the beat title";
      if (!uploadForm.description.trim()) return "Please enter the description";
      if (!uploadForm.category.trim()) return "Please enter the category";
      if (!uploadForm.genre.trim()) return "Please enter the genre";
      if (!uploadForm.mood.trim()) return "Please enter the mood";
      if (!uploadForm.key_signature.trim()) return "Please enter the key signature";
      if (!uploadForm.bpm.trim()) return "Please enter the BPM";
    }

    if (currentStep === 2) {
      if (!uploadForm.licenses.basic.trim()) {
        return "Basic license price is missing";
      }

      if (!uploadForm.licenses.standard.trim()) {
        return "Standard license price is missing";
      }

      if (!uploadForm.licenses.unlimited.trim()) {
        return "Unlimited license price is missing";
      }

      if (!uploadForm.licenses.exclusive.trim()) {
        return "Exclusive license price is missing";
      }
    }

    if (currentStep === 3 && formMode === "create") {
      if (!uploadForm.audio_preview) {
        return "Please upload the preview MP3";
      }

      if (!uploadForm.audio_file) {
        return "Please upload the licensed MP3 file";
      }

      if (!uploadForm.wave_file) {
        return "Please upload the WAV file";
      }

      if (!uploadForm.stem_file) {
        return "Please upload the stem ZIP file";
      }
    }

    

    return "";
  };

  const handleUploadNext = () => {
    const error = validateCurrentStep();

    if (error) {
      showToast(error);
      return;
    }

    setCurrentStep((prev) => Math.min(4, prev + 1));
  };

  const handleUploadBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleSaveBeat = async () => {
    if (!token) {
      showToast("Please login again");
      return;
    }

    try {
      setCreatingBeat(true);
      setBeatUploadWasabiProgress(getInitialBeatUploadProgress());

      if (formMode === "create") {
        if (
          !uploadForm.cover_image ||
          !uploadForm.audio_preview ||
          !uploadForm.audio_file ||
          !uploadForm.wave_file ||
          !uploadForm.stem_file
        ) {
          showToast("Please upload all required beat files");
          return;
        }

        const uploadItems = [
          {
            field: "audio_preview" as const,
            file: uploadForm.audio_preview,
          },
          {
            field: "audio_file" as const,
            file: uploadForm.audio_file,
          },
          {
            field: "wave_file" as const,
            file: uploadForm.wave_file,
          },
          {
            field: "stem_file" as const,
            file: uploadForm.stem_file,
          },
        ];

        const uploadedFiles = await Promise.all(
          uploadItems.map((item) =>
            uploadBeatFileToWasabi({
              token,
              field: item.field,
              file: item.file,
              onProgress: (field, progress) => {
                setBeatUploadWasabiProgress((prev) => ({
                  ...prev,
                  [field]: progress,
                }));
              },
            })
          )
        );

        const fileKeys = uploadedFiles.reduce(
          (acc, item) => {
            acc[item.field] = item.fileKey;
            return acc;
          },
          {} as Record<BeatWasabiField, string>
        );

        const response = await createAdminBeat(token, {
          title: uploadForm.title,
          description: uploadForm.description,
          category: uploadForm.genre,
          genre: uploadForm.genre,
          mood: uploadForm.mood,
          key_signature: uploadForm.key_signature,
          bpm: uploadForm.bpm,
          duration: uploadForm.duration,
          status: uploadForm.status,
          licenses: uploadForm.licenses,
          cover_image: uploadForm.cover_image,
          audio_preview: fileKeys.audio_preview,
          audio_file: fileKeys.audio_file,
          wave_file: fileKeys.wave_file,
          stem_file: fileKeys.stem_file,
        });

        showToast(response.data.message || "Beat uploaded successfully");
      }

      if (formMode === "edit") {
        if (!editingBeatUuid) {
          showToast("No beat selected for editing");
          return;
        }

        const replacementUploadItems = [
          uploadForm.audio_preview
            ? {
                field: "audio_preview" as const,
                file: uploadForm.audio_preview,
              }
            : null,
          uploadForm.audio_file
            ? {
                field: "audio_file" as const,
                file: uploadForm.audio_file,
              }
            : null,
          uploadForm.wave_file
            ? {
                field: "wave_file" as const,
                file: uploadForm.wave_file,
              }
            : null,
          uploadForm.stem_file
            ? {
                field: "stem_file" as const,
                file: uploadForm.stem_file,
              }
            : null,
        ].filter(
          (item): item is { field: BeatWasabiField; file: File } =>
            item !== null
        );

        const uploadedReplacementFiles = await Promise.all(
          replacementUploadItems.map((item) =>
            uploadBeatFileToWasabi({
              token,
              field: item.field,
              file: item.file,
              onProgress: (field, progress) => {
                setBeatUploadWasabiProgress((prev) => ({
                  ...prev,
                  [field]: progress,
                }));
              },
            })
          )
        );

        const replacementFileKeys = uploadedReplacementFiles.reduce(
          (acc, item) => {
            acc[item.field] = item.fileKey;
            return acc;
          },
          {} as Partial<Record<BeatWasabiField, string>>
        );

        const response = await updateAdminBeat(token, editingBeatUuid, {
          title: uploadForm.title,
          description: uploadForm.description,
          category: uploadForm.genre,
          genre: uploadForm.genre,
          mood: uploadForm.mood,
          key_signature: uploadForm.key_signature,
          bpm: uploadForm.bpm,
          duration: uploadForm.duration,
          status: uploadForm.status,
          licenses: uploadForm.licenses,

          ...(uploadForm.cover_image
            ? { cover_image: uploadForm.cover_image }
            : {}),

          ...(replacementFileKeys.audio_preview
            ? { audio_preview: replacementFileKeys.audio_preview }
            : {}),

          ...(replacementFileKeys.audio_file
            ? { audio_file: replacementFileKeys.audio_file }
            : {}),

          ...(replacementFileKeys.wave_file
            ? { wave_file: replacementFileKeys.wave_file }
            : {}),

          ...(replacementFileKeys.stem_file
            ? { stem_file: replacementFileKeys.stem_file }
            : {}),
        });

        showToast(response.data.message || "Beat updated successfully");
      }

      setUploadDrawerOpen(false);
      setCurrentStep(1);
      setFormMode("create");
      setEditingBeatUuid(null);
      setUploadForm(initialUploadBeatForm);
      setBeatUploadWasabiProgress(getInitialBeatUploadProgress());

      await fetchBeats();
      await fetchBeatStats();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not save beat";

      showToast(message);
    } finally {
      setCreatingBeat(false);
    }
  };

  const handleEditBeat = async (beatUuid: string) => {
    if (!token) {
      showToast("Please login again");
      return;
    }

    try {

      const response = await getAdminSingleBeat(token, beatUuid);
      const beat = response.data.data;

      const basicLicense = beat.licenses.find(
        (license) => license.license_tier === "basic"
      );

      const standardLicense = beat.licenses.find(
        (license) => license.license_tier === "standard"
      );

      const unlimitedLicense = beat.licenses.find(
        (license) => license.license_tier === "unlimited"
      );

      const exclusiveLicense = beat.licenses.find(
        (license) => license.license_tier === "exclusive"
      );

      setFormMode("edit");
      setEditingBeatUuid(beat.uuid);
      setCurrentStep(1);

      setUploadForm({
        title: beat.title,
        description: beat.description,
        category: beat.genre,
        genre: beat.genre,
        mood: beat.mood,
        key_signature: beat.key_signature,
        bpm: String(beat.bpm),
        duration: beat.duration,
        status: beat.status as UploadBeatForm["status"],

        licenses: {
          basic: String(basicLicense?.price ?? FIXED_BEAT_LICENSE_PRICES.basic),
          standard: String(standardLicense?.price ?? FIXED_BEAT_LICENSE_PRICES.standard),
          unlimited: String(unlimitedLicense?.price ?? FIXED_BEAT_LICENSE_PRICES.unlimited),
          exclusive: String(exclusiveLicense?.price ?? FIXED_BEAT_LICENSE_PRICES.exclusive),
        },

        cover_image: null,
        audio_preview: null,
        audio_file: null,
        wave_file: null,
        stem_file: null,
      });

      setUploadDrawerOpen(true);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not load beat for editing";

      showToast(message);
    } finally {
      
    }
  };



  return (
    <>
      <div className="space-y-6 pb-10">
        <section className="flex flex-col justify-between gap-5 rounded-4xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-6 backdrop-blur-xl lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              Beats Inventory
            </p>

            <h1 className="mt-3 font-heading text-3xl font-semibold text-slate-950 dark:text-white md:text-4xl">
              Beat Management
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 dark:text-white/55">
              Manage your catalog, pricing, publishing status, and beat activity.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setFormMode("create");
              setEditingBeatUuid(null);
              setUploadForm(initialUploadBeatForm);
              setCurrentStep(1);
              setUploadDrawerOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" />
            Upload New Beat
          </button>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <article
                key={stat.label}
                className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 p-5 backdrop-blur-xl"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-500 dark:text-white/45">{stat.label}</p>

                    <h2 className="mt-2 font-heading text-3xl font-semibold text-slate-950 dark:text-white">
                      {stat.value}
                    </h2>
                  </div>

                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        <section className="rounded-[1.75rem] border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 backdrop-blur-xl">
          <div className="flex flex-col gap-4 border-b border-slate-200/90 dark:border-white/10 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
                Catalog
              </h2>

              <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
                Showing {firstItem} to {lastItem} of {total} beats
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-white/35" />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search beats..."
                  className="h-11 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 pl-11 pr-4 text-sm text-slate-950 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-white/30 focus:border-primary/50 focus:ring-2 focus:ring-primary/15 sm:w-72"
                />
              </div>

              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="h-11 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
              >
                <option value="">Status: All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="draft">Draft</option>
              </select>

              <select
                value={featuredFilter}
                disabled={Boolean(search.trim())}
                onChange={(event) => {
                  setFeaturedFilter(event.target.value);
                  setPage(1);
                }}
                className="h-11 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <option value="">Featured: All</option>
                <option value="true">Featured</option>
                <option value="false">Not Featured</option>
              </select>
              
            </div>
          </div>

          <div className="divide-y divide-white/10">
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-3 px-5 py-16 text-center">
                <Loader2 className="h-7 w-7 animate-spin text-primary" />
                <p className="text-sm text-slate-500 dark:text-white/45">Loading beats...</p>
              </div>
            ) : beats.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <p className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
                  No beats found
                </p>

                <p className="mt-2 text-sm text-slate-500 dark:text-white/45">
                  Try changing your search or filters.
                </p>
              </div>
            ) : (
              beats.map((beat) => (
                <article
                  key={beat.uuid}
                  className="group px-4 py-5 transition-colors hover:bg-slate-100/70 dark:hover:bg-white/3 sm:px-5"
                >
                  <div className="grid gap-4 xl:grid-cols-[minmax(260px,1.5fr)_minmax(160px,0.7fr)_minmax(150px,0.55fr)_auto] xl:items-center">
                    <button
                      type="button"
                      onClick={() => void handleViewBeat(beat.uuid)}
                      className="flex min-w-0 items-center gap-3 rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                      aria-label={`View details for ${beat.title}`}
                    >
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-white/10 ring-1 ring-white/10">
                        <Image
                          src={beat.cover_image_url}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex min-w-0 items-center gap-2">
                          <h3 className="truncate font-heading text-base font-semibold text-slate-950 dark:text-white transition-colors group-hover:text-primary">
                            {beat.title}
                          </h3>

                          {beat.is_featured === 1 && (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-yellow-400/10 px-2 py-1 text-[0.68rem] font-semibold text-amber-700 dark:text-yellow-300">
                              <Star className="h-3 w-3 fill-current" />
                              Featured
                            </span>
                          )}
                        </div>

                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-white/40">
                          <Music2 className="h-3.5 w-3.5" />
                          {beat.duration} • {beat.key_signature}
                        </p>
                      </div>
                    </button>

                    <div className="flex flex-wrap items-center gap-2 pl-19 xl:pl-0">
                      <span className="rounded-full bg-white/6 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-white/65">
                        {beat.genre}
                      </span>
                      <span className="rounded-full bg-white/6 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-white/65">
                        {beat.bpm} BPM
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 pl-19 xl:block xl:pl-0">
                      <div>
                        <p className="text-[0.68rem] uppercase tracking-[0.12em] text-slate-400 dark:text-white/30">
                          From
                        </p>
                        <p className="mt-1 font-semibold text-slate-950 dark:text-white">
                          {formatUSD(beat.min_price)}
                        </p>
                      </div>

                      <span
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-semibold xl:mt-2 xl:inline-flex",
                          beat.status === "active"
                            ? "bg-primary/10 text-primary"
                            : beat.status === "draft"
                              ? "bg-yellow-500/10 text-amber-700 dark:text-yellow-300"
                              : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-white/55"
                        )}
                      >
                        {formatStatus(beat.status)}
                      </span>
                    </div>

                    <div className="grid grid-cols-[1fr_1fr_auto] gap-2 pl-19 xl:flex xl:justify-end xl:pl-0">
                      <button
                        type="button"
                        onClick={() => void handleViewBeat(beat.uuid)}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-3 text-xs font-semibold text-slate-600 dark:text-white/65 transition-colors hover:border-primary/30 hover:text-primary"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleEditBeat(beat.uuid)}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-3 text-xs font-semibold text-slate-600 dark:text-white/65 transition-colors hover:border-primary/30 hover:text-primary"
                      >
                        <Edit3 className="h-4 w-4" />
                        Edit
                      </button>

                      <AdminBeatRowActions
                        beat={beat}
                        onView={handleViewBeat}
                        onEdit={handleEditBeat}
                        onRefresh={fetchBeats}
                        showPrimaryActions={false}
                      />
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>

          <div className="flex flex-col gap-4 border-t border-slate-200/90 dark:border-white/10 px-5 py-4 text-sm text-slate-500 dark:text-white/45 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing {firstItem} to {lastItem} of {total} beats
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <span>Items per page</span>

              <select
                value={limit}
                onChange={(event) => {
                  setLimit(Number(event.target.value));
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-3 py-2 text-slate-950 dark:text-white outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>

              <span className="ml-2">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-3 py-2 text-slate-600 dark:text-white/60 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-40"
              >
                Prev
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-3 py-2 text-slate-600 dark:text-white/60 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>

        <AdminBeatDetailsDrawer
          beat={selectedBeat}
          loading={loadingSingleBeat}
          onClose={() => {
            setSelectedBeat(null);
            setLoadingSingleBeat(false);
          }}
        />
      </div>

      <UploadBeatDrawer
        open={uploadDrawerOpen}
        step={currentStep}
        mode={formMode}
        submitting={creatingBeat}
        uploadProgress={beatUploadWasabiProgress}
        onClose={() => {
          if (creatingBeat) return;

          setUploadDrawerOpen(false);
          setCurrentStep(1);
          setFormMode("create");
          setEditingBeatUuid(null);
          setUploadForm(initialUploadBeatForm);
        }}
        onBack={handleUploadBack}
        onNext={handleUploadNext}
        onSubmit={handleSaveBeat}
      >
       {currentStep === 1 && (
          <UploadBeatStepDetails
            form={uploadForm}
            updateForm={updateUploadForm}
          />
        )}

        {currentStep === 2 && (
          <UploadBeatStepPricing
            form={uploadForm}
            updateLicenses={updateUploadLicenses}
          />
        )}

        {currentStep === 3 && (
          <UploadBeatStepFiles
            form={uploadForm}
            updateForm={updateUploadForm}
          />
        )}

        {currentStep === 4 && <UploadBeatReview form={uploadForm} />}
      </UploadBeatDrawer>
    </>
  );
}
