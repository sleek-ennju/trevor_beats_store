const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

type ApiClientOptions = RequestInit & {
  token?: string | null;
};

export type ApiResponse<T> = {
  success: boolean;
  status: number;
  data: T;
  message?: string;
};

async function parseResponse(response: Response): Promise<unknown> {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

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

  const parsed = await parseResponse(response);

  if (!response.ok) {
  if (parsed && typeof parsed === "object") {
    // case: { message: "..." }
    if (
      "message" in parsed &&
      typeof parsed.message === "string"
    ) {
      throw new Error(parsed.message);
    }

    // case: { data: { message: "..." } }
    if (
      "data" in parsed &&
      parsed.data &&
      typeof parsed.data === "object" &&
      "message" in parsed.data &&
      typeof parsed.data.message === "string"
    ) {
      throw new Error(parsed.data.message);
    }

    // ✅ case: { data: { error: "..." } }
    if (
      "data" in parsed &&
      parsed.data &&
      typeof parsed.data === "object" &&
      "error" in parsed.data &&
      typeof parsed.data.error === "string"
    ) {
      throw new Error(parsed.data.error);
    }
  }

  throw new Error(`Request failed with status ${response.status}`);
}

  if (
    parsed &&
    typeof parsed === "object" &&
    "success" in parsed &&
    parsed.success === false
  ) {
    if ("message" in parsed && typeof parsed.message === "string") {
      throw new Error(parsed.message);
    }

    throw new Error("Something went wrong. Please try again.");
  }

  return parsed as ApiResponse<T>;
}