import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { database } from "@/lib/supabase";
import { SESSION_COOKIE, signSession, verifySessionToken } from "@/lib/session-token";
import { roles, type SessionUser, type UserRole } from "@/types/domain";

export async function currentSession(touch = false): Promise<{ id: string; user: SessionUser } | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const id = await verifySessionToken(token);
  if (!id) return null;
  const { data, error } = await database().rpc("session_user", { p_id: id, p_touch: touch });
  if (error) throw new Error("Pemeriksaan sesi gagal. Coba kembali.");
  const row = data?.[0] as SessionUser | undefined;
  if (!row || !roles.includes(row.peran)) return null;
  if (touch) {
    (await cookies()).set(SESSION_COOKIE, await signSession(id), {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86400,
    });
  }
  return { id, user: row };
}
export async function requireUser(allowed?: readonly UserRole[], touch = false) {
  const session = await currentSession(touch);
  if (!session) redirect("/login?alasan=sesi");
  if (allowed && !allowed.includes(session.user.peran)) redirect("/akses-ditolak");
  return session.user;
}
export async function createSession(userId: number) {
  const id = randomUUID();
  const { error } = await database().rpc("open_session", { p_id: id, p_user: userId });
  if (error) throw new Error("Sesi belum dapat dibuat.");
  const token = await signSession(id);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax",
    path: "/", maxAge: 86400,
  });
}
export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const id = token ? await verifySessionToken(token) : null;
  if (id) {
    const { error } = await database().rpc("close_session", { p_id: id });
    if (error) throw new Error("Belum dapat mengakhiri sesi. Coba kembali.");
  }
  jar.delete(SESSION_COOKIE);
}
