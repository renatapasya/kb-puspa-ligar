import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { database } from "@/lib/supabase";

export async function consumeLimit(scope: string, identifier: string, limit: number, seconds: number) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("Konfigurasi keamanan belum lengkap.");
  const key = createHmac("sha256", secret).update(scope + ":" + identifier).digest("hex");
  const { data, error } = await database().rpc("consume_rate_limit", {
    p_key: key, p_limit: limit, p_seconds: seconds,
  });
  if (error) throw new Error("Pemeriksaan keamanan belum tersedia.");
  return data === true;
}
export async function requestAddress() {
  const h = await headers();
  // Vercel menimpa header ini. Instalasi di belakang proxy lain harus mengatur trust proxy.
  if (process.env.VERCEL) return h.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown";
  return "local";
}
export async function requireSameOrigin(request?: Request) {
  const h = await headers();
  // API same-origin harus mengacu pada host request yang sedang dituju.
  // APP_URL tetap menjadi fallback untuk pemanggil tanpa Request.
  const expected = request?.url || process.env.APP_URL;
  if (!expected) throw new Error("Permintaan tidak diizinkan.");
  let target: URL;
  try { target = new URL(expected); } catch { throw new Error("Permintaan tidak diizinkan."); }
  const origin = h.get("origin");
  if (origin) {
    if (origin !== target.origin) throw new Error("Permintaan tidak diizinkan.");
    return;
  }
  // Fetch same-origin dapat tidak menyertakan Origin. Fetch Metadata ditetapkan
  // browser; same-site/cross-site tidak diterima. Host harus tepat sesuai APP_URL.
  if (h.get("sec-fetch-site") !== "same-origin" || h.get("host") !== target.host) {
    throw new Error("Permintaan tidak diizinkan.");
  }
}
