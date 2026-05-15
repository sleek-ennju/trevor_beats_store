import { apiClient } from "@/lib/api/api-client";

export type BookingPaymentMethod = "stripe" | "paypal" | "crypto";

export type SubmitBookingPayload = {
  fullname: string;
  email: string;
  phone: string;
  duration: string;
  session_type: string;
  selected_date: string;
  selected_time: string;
  currency: "USD";
  amount: number;
  notes: string;
  service_type: "bookings";
  backup: boolean;
  payment_method: BookingPaymentMethod;
};

export type SubmitBookingResponse = {
  success: boolean;
  message: string;
  payment_url: string;
  reference: string;
  order_uuid: string;
};

export async function submitBooking(
  payload: SubmitBookingPayload,
  token: string
) {
  return apiClient<SubmitBookingResponse>("/submit/bookings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}