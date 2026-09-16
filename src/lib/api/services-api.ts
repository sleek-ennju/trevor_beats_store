import { apiClient } from "@/lib/api/api-client";

export type ServicePaymentMethod =
  | "stripe"
  | "paypal"
  | "crypto"
  | "paystack";

export type SubmitServicePaymentResponse = {
  success: boolean;
  message: string;
  payment_url: string;
  reference: string;
  order_uuid: string;
};

export type MixMasteringPayload = {
  fullname: string;
  email: string;
  currency: string;
  amount: number;
  description: string;
  service_type: "mix_mastering";
  backup: boolean;
  payment_method: ServicePaymentMethod;
  fileKey: string;
};

export async function submitMixMastering(
  payload: MixMasteringPayload,
  token: string
) {
  return apiClient<SubmitServicePaymentResponse>("/submit/mix_mastering", {
    method: "POST",
    token,
    body: JSON.stringify({
      fullname: payload.fullname,
      email: payload.email,
      currency: payload.currency,
      amount: payload.amount,
      description: payload.description,
      service_type: payload.service_type,
      backup: payload.backup,
      payment_method: payload.payment_method,
      fileKey: payload.fileKey,
    }),
  });
}

/* =========================
   MULTIPART WASABI UPLOAD
========================= */

export type MultipartUploadPurpose = "mix_file";

export type CreateMultipartUploadPayload = {
  fileName: string;
  fileType: string;
  uploadPurpose: MultipartUploadPurpose;
};

export type CreateMultipartUploadResponse = {
  success: boolean;
  message?: string;
  uploadId: string;
  fileKey: string;
  bucket: string;
};

export async function createMultipartUpload(
  token: string,
  payload: CreateMultipartUploadPayload
) {
  const response = await apiClient<CreateMultipartUploadResponse>("/uploads/create-multipart", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });

  if (response.data?.success === false) {
    throw new Error(response.data.message || "Could not start multipart upload");
  }

  if (!response.data?.uploadId || !response.data.fileKey || !response.data.bucket) {
    throw new Error("Multipart upload response is missing required upload details");
  }

  return response;
}

export type PresignedMultipartPartPayload = {
  uploadId: string;
  fileKey: string;
  bucket: string;
  partNumber: number;
};

export type PresignedMultipartPartResponse = {
  success: boolean;
  url: string;
};

export async function getPresignedMultipartPartUrl(
  token: string,
  payload: PresignedMultipartPartPayload
) {
  return apiClient<PresignedMultipartPartResponse>("/uploads/presigned-part", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export type UploadedMultipartPart = {
  PartNumber: number;
  ETag: string;
};

export type CompleteMultipartUploadPayload = {
  uploadId: string;
  fileKey: string;
  bucket: string;
  parts: UploadedMultipartPart[];
};

export type CompleteMultipartUploadResponse = {
  success: boolean;
  fileKey?: string;
  fileUrl?: string;
  message?: string;
};

export async function completeMultipartUpload(
  token: string,
  payload: CompleteMultipartUploadPayload
) {
  return apiClient<CompleteMultipartUploadResponse>(
    "/uploads/complete-multipart",
    {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }
  );
}

export type AbortMultipartUploadPayload = {
  uploadId: string;
  fileKey: string;
  bucket: string;
};

export async function abortMultipartUpload(
  token: string,
  payload: AbortMultipartUploadPayload
) {
  return apiClient<{ success: boolean; message?: string }>("/abort/multipart", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

/* =========================
   OTHER SERVICES
========================= */

export type SubmitSongwritingPayload = {
  fullname: string;
  email: string;
  phone: string;
  numberSongs: number;
  currency: "USD";
  amount: number;
  service_type: "songwriting";
  backup: false;
  payment_method: ServicePaymentMethod;
};

export async function submitSongwriting(
  payload: SubmitSongwritingPayload,
  token: string
) {
  return apiClient<SubmitServicePaymentResponse>("/submit/songwriting", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export type SubmitPromotionPayload = {
  fullname: string;
  email: string;
  track_title: string;
  track_link: string;
  promotion_type: "tier_1" | "tier_2";
  currency: "USD";
  amount: number;
  message: string;
  service_type: "promotions";
  backup: false;
  payment_method: ServicePaymentMethod;
};

export async function submitPromotion(
  payload: SubmitPromotionPayload,
  token: string
) {
  return apiClient<SubmitServicePaymentResponse>("/submit/promotion", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}
