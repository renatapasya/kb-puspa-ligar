import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "ppdb_session";
export const IDLE_SECONDS = 15 * 60;
export const DASHBOARD_BY_ROLE = {
  orang_tua: "/orang-tua", admin: "/admin", kepala_sekolah: "/kepala-sekolah",
} as const;

function signingKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET minimal 32 karakter.");
  return new TextEncoder().encode(secret);
}
export async function signSession(id: string) {
  return new SignJWT({ sid: id }).setProtectedHeader({ alg: "HS256" })
    .setIssuer("ppdb-kb-puspa-ligar").setAudience("ppdb-web")
    .setIssuedAt().setExpirationTime("1d").sign(signingKey());
}
export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, signingKey(), {
      algorithms: ["HS256"], issuer: "ppdb-kb-puspa-ligar", audience: "ppdb-web",
    });
    return typeof payload.sid === "string" && /^[a-f0-9-]{36}$/.test(payload.sid) ? payload.sid : null;
  } catch { return null; }
}
