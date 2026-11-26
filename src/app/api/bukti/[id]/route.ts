import { NextRequest, NextResponse } from "next/server";
import { currentSession } from "@/lib/session";
import { registrationForUser } from "@/services/pendaftaran";
import { database } from "@/lib/supabase";
import { ensureEvidence } from "@/services/bukti";
import { PRIVATE_BUCKET } from "@/services/unggahan";
export const runtime = "nodejs";
export const maxDuration = 60;
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await currentSession(false);
    if (!session) return new NextResponse("Sesi berakhir. Masuk kembali.", { status: 401 });
    if (session.user.peran === "kepala_sekolah") return new NextResponse("Akses ditolak.", { status: 403 });
    const id = Number((await params).id);
    if (!await registrationForUser(id, session.user)) return new NextResponse("Data tidak ditemukan.", { status: 404 });
    const path = await ensureEvidence(id);
    const signed = await database().storage.from(PRIVATE_BUCKET).createSignedUrl(path, 60, { download: true });
    if (signed.error) throw new Error();
    const res = NextResponse.redirect(signed.data.signedUrl);res.headers.set("Cache-Control", "private, no-store");
    return res;
  } catch { return new NextResponse("Bukti belum dapat dibuat atau diunduh. Pendaftaran tetap tersimpan. Coba muat ulang untuk membuat ulang bukti.", { status: 503 }); }
}
