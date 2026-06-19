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

// export async function submitMixMastering(
//   payload: MixMasteringPayload,
//   token: string
// ) {
//   const formData = new FormData();

//   formData.append("fullname", payload.fullname);
//   formData.append("email", payload.email);
//   formData.append("currency", payload.currency);
//   formData.append("amount", String(payload.amount));
//   formData.append("description", payload.description);
//   formData.append("service_type", payload.service_type);
//   formData.append("backup", String(payload.backup));
//   formData.append("payment_method", payload.payment_method);
//   formData.append("file", payload.file);

//   return apiClient<SubmitServicePaymentResponse>("/submit/mix_mastering", {
//     method: "POST",
//     token,
//     body: formData,
//   });
// }

export async function submitMixMastering(
  payload: MixMasteringPayload,
  token: string
) {
  return apiClient<SubmitServicePaymentResponse>(
    "/submit/mix_mastering",
    {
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
    }
  );
}

export type PresignUploadPayload = {
  fileName: string;
  fileType: string;
  uploadPurpose: "mix_file";
};

export type PresignUploadResponse = {
  success: boolean;
  uploadUrl: string;
  fileKey: string;
  bucket: string;
};

export async function getWasabiUploadUrl(
  token: string,
  payload: PresignUploadPayload
) {
  return apiClient<PresignUploadResponse>(
    "/uploads/presign",
    {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }
  );
}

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