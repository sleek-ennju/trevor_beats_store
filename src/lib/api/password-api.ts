import { apiClient } from "@/lib/api/api-client";

type ForgotPasswordResponse = {
  success: boolean;
  message: string;
  userId?: string;
};

type ResetPasswordResponse = {
  success: boolean;
  message: string;
};

export async function requestPasswordReset(email: string) {
  return apiClient<ForgotPasswordResponse>("/user/changePassword/reset", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function completePasswordReset({
  token,
  password,
  confirmPassword,
}: {
  token: string;
  password: string;
  confirmPassword: string;
}) {
  return apiClient<ResetPasswordResponse>("/user/changePassword/complete", {
    method: "POST",
    body: JSON.stringify({
      token,
      password,
      confirmPassword,
    }),
  });
}