export function saveTokens(access: string, refresh: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("riq_access", access);
  localStorage.setItem("riq_refresh", refresh);
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("riq_access");
}

export function clearTokens() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("riq_access");
  localStorage.removeItem("riq_refresh");
}
