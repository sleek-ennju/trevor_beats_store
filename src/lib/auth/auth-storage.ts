export function getAccessToken() {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("accessToken");
}

export function isAuthenticated() {
  return Boolean(getAccessToken());
}