import { NextRequest, NextResponse } from "next/server";
import { currentSession } from "@/lib/session";
import { database } from "@/lib/supabase";
import { registrationForUser } from "@/services/pendaftaran";
import { PRIVATE_BUCKET } from "@/services/unggahan";
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await currentSession(false);
    if (!session) return NextResponse.json({ message: "Sesi berakhir." }, { status: 401 });
    if (session.user.peran === "kepala_sekolah") return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
    const id = Number((await params).id);
    if (!Number.isSafeInteger(id) || id < 1) return new NextResponse("Data tidak ditemukan.", { status: 404 });
    const db = database();
    const doc = await db.from("dokumen_pendaftaran").select("id_pendaftaran,path_berkas").eq("id_dokumen", id).maybeSingle();
    if (doc.error) throw new Error();
    if (!doc.data || !await registrationForUser(doc.data.id_pendaftaran, session.user)) return new NextResponse("Data tidak ditemukan.", { status: 404 });
    const preview = request.nextUrl.searchParams.get("preview") === "1";
    const signed = await db.storage.from(PRIVATE_BUCKET).createSignedUrl(doc.data.path_berkas, 60, { download: preview ? false : true });
    if (signed.error) throw new Error();
    const response = NextResponse.redirect(signed.data.signedUrl);
    response.headers.set("Cache-Control", "private, no-store");response.headers.set("Referrer-Policy", "no-referrer");response.headers.set("X-Content-Type-Options", "nosniff");
    return response;
  } catch { return new NextResponse("Berkas belum dapat diunduh. Coba kembali.", { status: 503 }); }
}
