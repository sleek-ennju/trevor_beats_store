"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "@/components/ui/smart-image";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { ArrowLeft, CheckCircle2, Coins, FileAudio, PenLine } from "lucide-react";

import {
  abortMultipartUpload,
  completeMultipartUpload,
  createMultipartUpload,
  getPresignedMultipartPartUrl,
  submitMixMastering,
  type UploadedMultipartPart,
  type ServicePaymentMethod,
} from "@/lib/api/services-api";


import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils/utils";
import { useAuthStore } from "@/store/auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";

const BASE_PRICE = 125;
const BACKUP_PRICE = 40;
const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB
const CONCURRENCY = 8;
const MIXING_MASTERING_DRAFT_KEY = "trevorbeats-mixing-mastering-draft";

type FormState = {
  fullname: string;
  email: string;
  description: string;
  backup: boolean;
  file: File | null;
};

const initialForm: FormState = {
  fullname: "",
  email: "",
  description: "",
  backup: false,
  file: null,
};

function formatUSD(value: number) {
  return `$${value.toFixed(2)}`;
}

export function MixingMasteringContent() {
  const t = useTranslations("MixingMasteringPage");

  const router = useRouter();

  const token = useAuthStore((state) => state.token);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const showToast = useCartToastStore((state) => state.showToast);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingFileName, setUploadingFileName] = useState("");

  const [form, setForm] = useState<FormState>(initialForm);
  const [checkoutStarted, setCheckoutStarted] = useState(false);
  const [processingMethod, setProcessingMethod] =
    useState<ServicePaymentMethod | null>(null);

  const serviceHighlights = [
    t("hero.highlights.turnaround"),
    t("hero.highlights.filesNeeded"),
    t("hero.highlights.revisions"),
    t("hero.highlights.secureUpload"),
  ];

  useEffect(() => {
    const savedDraft = sessionStorage.getItem(MIXING_MASTERING_DRAFT_KEY);

    if (!savedDraft) return;

    try {
      const parsed = JSON.parse(savedDraft) as Omit<FormState, "file">;
      setForm({
        ...parsed,
        file: null,
      });
    } catch {
      sessionStorage.removeItem(MIXING_MASTERING_DRAFT_KEY);
    }
  }, []);

  const amount = useMemo(() => {
    return form.backup ? BASE_PRICE + BACKUP_PRICE : BASE_PRICE;
  }, [form.backup]);

  const updateForm = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

    setCheckoutStarted(false);
  };

  const validateForm = () => {
    if (!form.fullname.trim()) return t("validation.fullname");
    if (!form.email.trim()) return t("validation.email");

    if (!form.file) {
      return "Please upload your stems file";
    }

    return "";
  };

  const handleProceed = () => {
    const error = validateForm();

    if (error) {
      showToast(error);
      return;
    }

    if (!isAuthenticated) {
      sessionStorage.setItem(
        MIXING_MASTERING_DRAFT_KEY,
        JSON.stringify({
          fullname: form.fullname,
          email: form.email,
          description: form.description,
          backup: form.backup,
        })
      );

      showToast(t("toast.signInToBook"));
      router.push("/login?redirect=/services/mixing-and-mastering");
      return;
    }

    setCheckoutStarted(true);
  };


  function createFileChunks(file: File) {
    const chunks: Blob[] = [];
    let start = 0;

    while (start < file.size) {
      chunks.push(file.slice(start, start + CHUNK_SIZE));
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
          reject(new Error("Could not upload file part"));
          return;
        }

        const etag = xhr.getResponseHeader("ETag") || xhr.getResponseHeader("etag");

        if (!etag) {
          reject(new Error("Upload completed but ETag was not returned"));
          return;
        }

        resolve(etag.replaceAll('"', ""));
      };

      xhr.onerror = () => {
        reject(new Error("Could not upload file part"));
      };

      xhr.send(chunk);
    });
  }

  async function uploadFileWithMultipart({
    token,
    file,
    onProgress,
  }: {
    token: string;
    file: File;
    onProgress: (progress: number) => void;
  }) {
    let uploadId = "";
    let fileKey = "";
    let bucket = "";

    try {
      const createResponse = await createMultipartUpload(token, {
        fileName: file.name,
        fileType: file.type || "application/zip",
        uploadPurpose: "mix_file",
      });

      uploadId = createResponse.data.uploadId;
      fileKey = createResponse.data.fileKey;
      bucket = createResponse.data.bucket;

      const chunks = createFileChunks(file);
      const uploadedParts: UploadedMultipartPart[] = [];
      const loadedByPart = new Map<number, number>();

      const updateTotalProgress = () => {
        const loaded = Array.from(loadedByPart.values()).reduce(
          (sum, value) => sum + value,
          0
        );

        onProgress(Math.round((loaded / file.size) * 100));
      };

      let nextIndex = 0;

      async function worker() {
        while (nextIndex < chunks.length) {
          const chunkIndex = nextIndex;
          nextIndex += 1;

          const partNumber = chunkIndex + 1;
          const chunk = chunks[chunkIndex];

          const partResponse = await getPresignedMultipartPartUrl(token, {
            uploadId,
            fileKey,
            bucket,
            partNumber,
          });

          const etag = await uploadChunkToWasabi({
            url: partResponse.data.url,
            chunk,
            onProgress: (loaded) => {
              loadedByPart.set(partNumber, loaded);
              updateTotalProgress();
            },
          });

          loadedByPart.set(partNumber, chunk.size);
          updateTotalProgress();

          uploadedParts.push({
            PartNumber: partNumber,
            ETag: etag,
          });
        }
      }

      await Promise.all(
        Array.from({ length: Math.min(CONCURRENCY, chunks.length) }, () =>
          worker()
        )
      );

      const sortedParts = uploadedParts.sort(
        (a, b) => a.PartNumber - b.PartNumber
      );

      await completeMultipartUpload(token, {
        uploadId,
        fileKey,
        bucket,
        parts: sortedParts,
      });

      onProgress(100);

      return fileKey;
    } catch (error) {
      if (uploadId && fileKey && bucket) {
        await abortMultipartUpload(token, {
          uploadId,
          fileKey,
          bucket,
        }).catch(() => undefined);
      }

      throw error;
    }
  }
  

  const handlePayment = async (paymentMethod: ServicePaymentMethod) => {
    const error = validateForm();

    if (error) {
      showToast(error);
      setCheckoutStarted(false);
      return;
    }

    if (!token) {
      showToast(t("toast.signInAgain"));
      router.push("/login?redirect=/services/mixing-and-mastering");
      return;
    }

    if (!form.file) {
      showToast("Please upload your stems file");
      return;
    }

    try {
      setProcessingMethod(paymentMethod);
      setUploadProgress(0);
      setUploadingFileName(form.file.name);

      const fileKey = await uploadFileWithMultipart({
        token,
        file: form.file,
        onProgress: setUploadProgress,
      });

      const response = await submitMixMastering(
        {
          fullname: form.fullname.trim(),
          email: form.email.trim(),
          currency: "USD",
          amount,
          description: form.description.trim(),
          service_type: "mix_mastering",
          backup: form.backup,
          payment_method: paymentMethod,
          fileKey: fileKey,
        },
        token
      );

      showToast(response.data.message || t("toast.paymentInitiated"));

      if (response.data.payment_url) {
        sessionStorage.removeItem(MIXING_MASTERING_DRAFT_KEY);
        window.location.href = response.data.payment_url;
        return;
      }

      showToast(t("toast.noPaymentLink"));
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : t("toast.submitFailed");

      showToast(message);
    } finally {
      setProcessingMethod(null);
      setUploadProgress(0);
      setUploadingFileName("");
    }
  };

  return (
    <main>
      <Container size="wide" className="py-10 pb-28">
        <Link
          href="/services"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("backToServices")}
        </Link>
        <section className="grid gap-8 rounded-3xl border border-border bg-card/70 p-5 md:p-7 lg:grid-cols-[320px_1fr] lg:items-center">
          <div className="relative aspect-[1.2/1] overflow-hidden rounded-2xl bg-muted">
            <Image
              src="/essentials/service-mixing.png"
              alt={t("hero.imageAlt")}
              fill
              priority
              className="object-cover"
              sizes="320px"
            />
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {t("hero.eyebrow")}
            </p>

            <h1 className="font-heading text-3xl font-semibold text-foreground md:text-4xl">
              {t("hero.title")}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
              {t("hero.description")}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {serviceHighlights.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-border bg-background/50 p-4"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <p className="text-sm leading-6 text-muted-foreground">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-14 text-center">
          <h2 className="font-heading text-2xl font-semibold text-foreground md:text-3xl">
            {t("booking.title")}
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            {t("booking.description")}
          </p>
        </section>

        <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleProceed();
            }}
            className="rounded-3xl border border-border bg-card/80 p-5 md:p-6"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  {t("form.fullname")}
                </label>

                <input
                  value={form.fullname}
                  onChange={(event) =>
                    updateForm("fullname", event.target.value)
                  }
                  placeholder={t("form.fullnamePlaceholder")}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  {t("form.email")}
                </label>

                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => updateForm("email", event.target.value)}
                  placeholder={t("form.emailPlaceholder")}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  {t("form.description")}
                </label>

                <textarea
                  value={form.description}
                  onChange={(event) =>
                    updateForm("description", event.target.value)
                  }
                  placeholder={t("form.descriptionPlaceholder")}
                  rows={6}
                  className="mt-2 w-full resize-none rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Upload Stems File
                </label>

                <label className="mt-2 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background px-4 py-6 text-center transition-colors hover:border-primary">
                  <FileAudio className="h-8 w-8 text-primary" />

                  <span className="mt-3 text-sm font-medium text-foreground">
                    {form.file ? form.file.name : "Click to upload stems file"}
                  </span>

                  <span className="mt-1 text-xs text-muted-foreground">
                    WAV, MP3, ZIP, FLAC, AIFF
                  </span>

                  <input
                    type="file"
                    className="hidden"
                    accept=".wav,.mp3,.zip,.flac,.aiff,.rar"
                    onChange={(event) =>
                      updateForm("file", event.target.files?.[0] ?? null)
                    }
                  />
                </label>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  {t("form.backup")}
                </label>

                <div className="mt-2 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => updateForm("backup", true)}
                    className={cn(
                      "rounded-xl border px-4 py-3 text-sm font-medium transition-colors",
                      form.backup
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t("form.yes")}
                  </button>

                  <button
                    type="button"
                    onClick={() => updateForm("backup", false)}
                    className={cn(
                      "rounded-xl border px-4 py-3 text-sm font-medium transition-colors",
                      !form.backup
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t("form.no")}
                  </button>
                </div>

                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                  {t("form.backupNote", {
                    price: formatUSD(BACKUP_PRICE),
                  })}
                </p>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 w-full rounded-xl bg-primary px-5 py-4 font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              {t("form.submit")}
            </button>
          </form>

          <aside className="h-fit rounded-3xl border border-border bg-card/80 p-5 md:p-6 lg:sticky lg:top-28">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold text-foreground">
                {t("summary.title")}
              </h2>

              <PenLine className="h-5 w-5 text-primary" />
            </div>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  {t("summary.service")}
                </span>
                <span className="font-medium text-foreground">
                  {t("hero.title")}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  {t("summary.basePrice")}
                </span>
                <span className="font-medium text-foreground">
                  {formatUSD(BASE_PRICE)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  {t("summary.backup")}
                </span>
                <span className="font-medium text-foreground">
                  {form.backup
                    ? formatUSD(BACKUP_PRICE)
                    : t("summary.noBackup")}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-border pt-4 text-lg">
                <span className="font-semibold text-foreground">
                  {t("summary.total")}
                </span>
                <span className="font-semibold text-primary">
                  {formatUSD(amount)}
                </span>
              </div>
            </div>

            {!checkoutStarted ? (
              <p className="mt-6 rounded-2xl border border-primary/20 bg-primary/10 p-4 text-xs leading-6 text-muted-foreground">
                {t("summary.checkoutHint")}
              </p>
            ) : (
              <div className="mt-6 space-y-3">
                {processingMethod && uploadingFileName && (
                  <div className="rounded-2xl border border-primary/20 bg-primary/10 p-4">
                    <div className="flex items-center justify-between gap-4 text-xs">
                      <span className="truncate font-medium text-foreground">
                        Uploading {uploadingFileName}
                      </span>

                      <span className="font-semibold text-primary">
                        {uploadProgress}%
                      </span>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-background">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}


                <button
                  type="button"
                  disabled={processingMethod !== null}
                  onClick={() => handlePayment("stripe")}
                  className="hidden group flex w-full items-center justify-center rounded-xl border border-[#635BFF]/25 bg-white px-4 py-4 shadow-sm transition-all duration-300 hover:border-[#635BFF]/45 hover:shadow-[0_0_25px_rgba(99,91,255,0.12)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 dark:border-[#635BFF]/35 dark:bg-white dark:shadow-[0_0_20px_rgba(99,91,255,0.10)] dark:hover:border-[#635BFF]/60 dark:hover:shadow-[0_0_28px_rgba(99,91,255,0.18)]"
                >
                  {processingMethod === "stripe" ? (
                    <span className="font-semibold text-muted-foreground">
                      {t("payments.preparingStripe")}
                    </span>
                  ) : (
                    <Image
                      src="/essentials/stripe.svg"
                      alt="Stripe"
                      width={70}
                      height={25}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                </button>

                <button
                  type="button"
                  disabled={processingMethod !== null}
                  onClick={() => handlePayment("paystack")}
                  className="group flex w-full items-center justify-center rounded-xl border border-[#00C3F7]/25 bg-white px-4 py-4 shadow-sm transition-all duration-300 hover:border-[#00C3F7]/45 hover:shadow-[0_0_25px_rgba(0,195,247,0.12)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 dark:border-[#00C3F7]/35 dark:bg-white dark:shadow-[0_0_20px_rgba(0,195,247,0.10)] dark:hover:border-[#00C3F7]/60 dark:hover:shadow-[0_0_28px_rgba(0,195,247,0.18)]"
                >
                  {processingMethod === "paystack" ? (
                    <span className="font-semibold text-muted-foreground">
                      {t("payments.connectingPaystack")}
                    </span>
                  ) : (
                    <Image
                      src="/essentials/paystack.svg"
                      alt="Paystack"
                      width={118}
                      height={30}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                </button>

                <p className="-mt-1 px-2 text-center text-[11px] leading-5 text-muted-foreground">
                  {t("payments.paystackNote")}
                </p>

                <button
                  type="button"
                  disabled={processingMethod !== null}
                  onClick={() => handlePayment("paypal")}
                  className="group flex w-full items-center justify-center rounded-xl bg-[#ffc439] px-4 py-4 shadow-inner shadow-black/5 transition-all duration-300 hover:shadow-[0_0_22px_rgba(255,196,57,0.35)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70"
                >
                  {processingMethod === "paypal" ? (
                    <span className="font-semibold text-[#003087]">
                      {t("payments.connectingPaypal")}
                    </span>
                  ) : (
                    <Image
                      src="/essentials/paypal-logo.svg"
                      alt="PayPal"
                      width={92}
                      height={26}
                      className="transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  )}
                </button>

                <button
                  type="button"
                  disabled={processingMethod !== null}
                  onClick={() => handlePayment("crypto")}
                  className="hidden flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-4 font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-70"
                >
                  <Coins className="h-5 w-5" />
                  {processingMethod === "crypto"
                    ? t("payments.preparingCrypto")
                    : t("payments.payCrypto")}
                </button>

                <button
                  type="button"
                  onClick={() => setCheckoutStarted(false)}
                  className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  {t("payments.editService")}
                </button>
              </div>
            )}
          </aside>
        </section>
      </Container>
    </main>
  );
}