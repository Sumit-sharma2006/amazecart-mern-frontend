/**
 * Normalize VITE_API_URL so relative paths, bare hostnames, and root backend
 * URLs without a trailing /api suffix all resolve cleanly in Vite & Vercel.
 */
function normalizeApiBase(rawValue) {
  let base = String(rawValue || "").trim().replace(/\/+$/, "");
  if (!base) return "/api";

  if (!base.startsWith("/") && !/^https?:\/\//i.test(base)) {
    const isLocal = /^(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(base);
    base = `${isLocal ? "http" : "https"}://${base}`;
  }

  if (/^https?:\/\//i.test(base) && !/\/api$/i.test(base)) {
    base = `${base}/api`;
  }
  return base;
}

const API_BASE = normalizeApiBase(import.meta.env.VITE_API_URL);

export async function apiRequest(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const rawText = await res.text();
  let data = null;
  let parsedOk = true;
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    parsedOk = false;
  }

  if (!res.ok) {
    const message =
      (parsedOk && data && data.message) ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }

  if (!parsedOk) {
    throw new Error(
      "API returned non-JSON (HTML). Configure VITE_API_URL to your backend /api URL and redeploy."
    );
  }

  return data;
}
