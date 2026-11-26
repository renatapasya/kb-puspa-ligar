import { z } from "zod";
export const documentKinds = ["kartu_keluarga", "akta_kelahiran", "pas_foto"] as const;
export type DocumentKind = typeof documentKinds[number];
export const documentKindSchema = z.enum(documentKinds);
export const documentLabels: Record<DocumentKind, string> = {
  kartu_keluarga: "Kartu Keluarga", akta_kelahiran: "Akta Kelahiran", pas_foto: "Pas Foto Anak",
};
export function validateDocumentMeta(kind: DocumentKind, file: { name: string; size: number; type: string }) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  const match = file.type === "application/pdf" ? extension === "pdf"
    : file.type === "image/jpeg" ? extension === "jpg" || extension === "jpeg"
    : file.type === "image/png" ? extension === "png" : false;
  const limit = kind === "pas_foto" ? 1048576 : 2097152;
  const allowed = kind === "pas_foto" ? ["image/jpeg", "image/png"] : ["application/pdf", "image/jpeg"];
  if (!allowed.includes(file.type) || !match) return kind === "pas_foto" ? "Gunakan JPG atau PNG." : "Gunakan PDF atau JPG.";
  if (!file.size || file.size > limit) return `Ukuran berkas harus lebih dari 0 dan maksimal ${limit / 1048576} MB.`;
  if (file.name.length > 150 || /[\u0000-\u001f\u007f]/.test(file.name)) return "Nama berkas tidak valid atau lebih dari 150 karakter.";
  return null;
}
// Pemeriksaan magic bytes di server melengkapi MIME dan ekstensi dari metadata.
export function validDocumentBytes(mime: string, bytes: Uint8Array) {
  if (mime === "application/pdf") return new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-";
  if (mime === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (mime === "image/png") return [137,80,78,71,13,10,26,10].every((v, i) => bytes[i] === v);
  return false;
}
