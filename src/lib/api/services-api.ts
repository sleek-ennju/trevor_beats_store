import { apiClient } from "@/lib/api/api-client";

export type ServicePaymentMethod =
  | "stripe"
  | "paypal"
  | "crypto"
  | "paystack";

export type SubmitMixMasteringPayload = {
  fullname: string;
  email: string;
  currency: "USD";
  amount: number;
  description: string;
  service_type: "mix_mastering";
  backup: boolean;
  payment_method: ServicePaymentMethod;
};

export type SubmitServicePaymentResponse = {
  success: boolean;
  message: string;
  payment_url: string;
  reference: string;
  order_uuid: string;
};

export async function submitMixMastering(
  payload: SubmitMixMasteringPayload,
  token: string
) {
  return apiClient<SubmitServicePaymentResponse>("/submit/mix_mastering", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}