import { apiClient } from "@/lib/api/api-client";

export type BookingPaymentMethod = "stripe" | "paypal" | "crypto" | "paystack";

export type SubmitBookingPayload = {
  fullname: string;
  email: string;
  phone: string;
  duration: number;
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

export type StudioAvailableSlot = {
  start_time: string;
  end_time: string;
};

export type StudioAvailabilityData = {
  success: boolean;
  data: {
    date: string;
    timezone: string;
    hourly_rate: number;
    available_slots: StudioAvailableSlot[];
  };
};

export type StudioUnavailableDatesData = {
  success: boolean;
  data: {
    dates: string[];
  };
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

export async function getStudioUnavailableDates() {
  return apiClient<StudioUnavailableDatesData>(
    "/bookings/studio/unavailable-dates",
    {
      method: "GET",
    }
  );
}

export async function getStudioAvailability(date: string) {
  return apiClient<StudioAvailabilityData>(
    `/bookings/studio/availability?date=${encodeURIComponent(date)}`,
    {
      method: "GET",
    }
  );
}