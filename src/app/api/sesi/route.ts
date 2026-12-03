import { NextRequest, NextResponse } from "next/server";
import { currentSession } from "@/lib/session";
import { requireSameOrigin } from "@/lib/security";

export async function GET() {
  try {
    const session = await currentSession(false);
    if (!session) return NextResponse.json({ message: "Sesi berakhir." }, { status: 401 });
    return NextResponse.json({ lastSeen: session.user.last_seen }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ message: "Layanan sesi belum tersedia." }, { status: 503 }); }
}
export async function POST(request: NextRequest) {
  try { await requireSameOrigin(request); }
  catch { return NextResponse.json({ message: "Akses ditolak." }, { status: 403 }); }
  try {
    const session = await currentSession(true);
    if (!session) return NextResponse.json({ message: "Sesi berakhir." }, { status: 401 });
    return NextResponse.json({ lastSeen: session.user.last_seen }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ message: "Layanan sesi belum tersedia." }, { status: 503 }); }
}
