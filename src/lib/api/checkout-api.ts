import { apiClient } from "@/lib/api/api-client";

export type PaymentMethod = "stripe" | "paypal" | "crypto" | "paystack";

export type CheckoutItemPayload = {
  beat_uuid: string;
  license_tier_uuid: string;
  price: number;
};

export type InitiateCheckoutPayload = {
  items: CheckoutItemPayload[];
  payment_method: PaymentMethod;
  currency: "USD";
};

export type InitiateCheckoutResponse = {
  success: boolean;
  order_uuid: string;
  order_reference: string;
  payment_url: string | null;
  payment_reference: string;
  crypto_details: unknown | null;
};

export type VerifyPaymentResponse = {
  success: boolean;
  status: "completed" | "failed" | "pending" | string;
  order_uuid: string;
  message: string;
};

export async function initiateCheckout(
  payload: InitiateCheckoutPayload,
  token: string
) {
  return apiClient<InitiateCheckoutResponse>("/checkout/initiate", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export async function verifyPayment(reference: string, token: string) {
  return apiClient<VerifyPaymentResponse>(
    `/checkout/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      token,
    }
  );
}