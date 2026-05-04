const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

type ApiClientOptions = RequestInit & {
  token?: string | null;
};

export type ApiResponse<T> = {
  success: boolean;
  status: number;
  data: T;
};

export async function apiClient<T>(
  endpoint: string,
  options: ApiClientOptions = {}
): Promise<ApiResponse<T>> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured");
  }

  const { token, headers, ...fetchOptions } = options;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const json = await response.json();

  if (!response.ok || json.success === false) {
    const message =
      json?.data?.message ||
      json?.message ||
      "Something went wrong. Please try again.";

    throw new Error(message);
  }

  return json;
}