import { NextRequest, NextResponse } from "next/server";
import { limitedFormData } from "@/lib/limited-form";
import { randomUUID } from "node:crypto";
import { currentSession } from "@/lib/session";
import { consumeLimit, requireSameOrigin } from "@/lib/security";
import { database } from "@/lib/supabase";
import { documentKindSchema, validateDocumentMeta, validDocumentBytes } from "@/lib/validations/dokumen";
import { cleanupUploads, PRIVATE_BUCKET } from "@/services/unggahan";
export const runtime = "nodejs";
export const maxDuration = 60;
function fail(message: string, status = 400) { return NextResponse.json({ message }, { status }); }
export async function POST(request: NextRequest) {
  try { await requireSameOrigin(request); } catch { return fail("Permintaan unggah tidak berasal dari alamat aplikasi ini.", 403); }
  let userId: number | undefined;
  let uploadId: string | undefined;
  try {
    const session = await currentSession(true);
    if (!session) return fail("Sesi berakhir. Masuk kembali sebelum mengunggah.", 401);
    if (!["orang_tua", "admin"].includes(session.user.peran)) return fail("Akun ini tidak memiliki hak untuk mengunggah dokumen pendaftaran.", 403);
    userId = session.user.id_user;
    if (!await consumeLimit("upload", String(userId), 30, 900)) return fail("Terlalu banyak unggahan. Coba kembali nanti.", 429);
    // Batas multipart satu berkas, di bawah batas request Vercel 4,5 MB.
    const length = Number(request.headers.get("content-length") || 0);
    if (length > 2300000) return fail("Ukuran permintaan terlalu besar.", 413);
    const form = await limitedFormData(request, 2300000);
    const kind = documentKindSchema.safeParse(form.get("jenis_dokumen"));
    const file = form.get("berkas");
    if (!kind.success || !(file instanceof File)) return fail("Pilih jenis dokumen dan berkas yang valid.");
    const invalid = validateDocumentMeta(kind.data, file);
    if (invalid) return fail(invalid);
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!validDocumentBytes(file.type, bytes)) return fail("Isi berkas tidak sesuai dengan format yang dipilih.");
    uploadId = randomUUID();
    const db = database();
    const { data: path, error } = await db.rpc("reserve_document_upload", {
      p_actor: userId, p_id: uploadId, p_kind: kind.data, p_name: file.name, p_mime: file.type, p_size: file.size,
    });
    if (error || typeof path !== "string") return fail(error?.message.includes("ditutup") ? "pendaftaran telah ditutup" : "Unggahan belum dapat disiapkan. Bersihkan unggahan kedaluwarsa atau coba kembali.");
    const uploaded = await db.storage.from(PRIVATE_BUCKET).upload(path, bytes, { contentType: file.type, upsert: false });
    if (uploaded.error) throw new Error("upload");
    const completed = await db.rpc("complete_document_upload", { p_actor: userId, p_id: uploadId });
    if (completed.error || completed.data !== true) throw new Error("complete");
    return NextResponse.json({ id: uploadId, name: file.name, kind: kind.data }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    if (userId && uploadId) { try { await cleanupUploads(userId, uploadId); } catch { /* Metadata cancelled tetap tersedia untuk percobaan pembersihan berikutnya. */ } }
    return fail("Unggah belum berhasil. Berkas pilihan tetap tersedia; silakan coba lagi.", 503);
  }
}
