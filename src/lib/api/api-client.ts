import { ADMIN_SESSION_EXPIRED_EVENT } from "@/lib/auth/admin-session-recovery";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

type ApiClientOptions = RequestInit & {
  token?: string | null;
  next?: {
    revalidate?: number | false;
    tags?: string[];
  };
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getErrorMessage(parsed: unknown, fallback: string) {
  if (!isRecord(parsed)) return fallback;

  if (typeof parsed.message === "string") {
    return parsed.message;
  }

  if (isRecord(parsed.data)) {
    if (typeof parsed.data.message === "string") {
      return parsed.data.message;
    }

    if (typeof parsed.data.error === "string") {
      return parsed.data.error;
    }
  }

  return fallback;
}

function getResponseStatus(parsed: unknown) {
  if (!isRecord(parsed)) return undefined;

  if (typeof parsed.status === "number") return parsed.status;
  if (isRecord(parsed.data) && typeof parsed.data.status === "number") {
    return parsed.data.status;
  }

  return undefined;
}

function notifyExpiredAdminSession({
  response,
  parsed,
  token,
}: {
  response: Response;
  parsed: unknown;
  token?: string | null;
}) {
  if (!token || typeof window === "undefined") return;

  const isAdminPage = /^\/(?:[a-z]{2}\/)?admin(?:\/|$)/.test(
    window.location.pathname
  );
  if (!isAdminPage) return;

  const message = getErrorMessage(parsed, "");
  const parsedStatus = getResponseStatus(parsed);
  const explicitlyExpired =
    /(?:token|session).*(?:expired|invalid)|(?:expired|invalid).*(?:token|session)|unauthenticated/i.test(
      message
    );

  if (response.status !== 401 && parsedStatus !== 401 && !explicitlyExpired) {
    return;
  }

  window.dispatchEvent(
    new CustomEvent(ADMIN_SESSION_EXPIRED_EVENT, {
      detail: { message },
    })
  );
}

export async function apiClient<T>(
  endpoint: string,
  options: ApiClientOptions = {}
): Promise<ApiResponse<T>> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured");
  }

  const { token, headers, ...fetchOptions } = options;

  const isFormData =
    typeof FormData !== "undefined" && fetchOptions.body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers: {
      ...(!isFormData ? { "Content-Type": "application/json" } : {}),
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const parsed = await parseResponse(response);

  notifyExpiredAdminSession({ response, parsed, token });

  if (!response.ok) {
    throw new Error(
      getErrorMessage(parsed, `Request failed with status ${response.status}`)
    );
  }

  if (isRecord(parsed) && parsed.success === false) {
    throw new Error(
      getErrorMessage(parsed, "Something went wrong. Please try again.")
    );
  }

  return parsed as ApiResponse<T>;
}
