import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE, DASHBOARD_BY_ROLE } from "@/lib/session-token";
import { database } from "@/lib/supabase";
import { roles, type SessionUser } from "@/types/domain";
import { jakartaDate } from "@/lib/dates";

// Next.js 16 memakai proxy.ts sebagai entry point pengganti konvensi middleware.ts.
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const id = token ? await verifySessionToken(token) : null;
  if (!id) {
    const res = NextResponse.redirect(new URL("/login?alasan=sesi", request.url));
    res.cookies.delete(SESSION_COOKIE);
    return res;
  }
  try {
    const { data, error } = await database().rpc("session_user", { p_id: id, p_touch: false });
    if (error) return new NextResponse("Layanan sesi belum tersedia. Silakan coba kembali.", { status: 503 });
    const user = data?.[0] as SessionUser | undefined;
    if (!user || !roles.includes(user.peran)) {
      const res = NextResponse.redirect(new URL("/login?alasan=sesi", request.url));
      res.cookies.delete(SESSION_COOKIE);
      return res;
    }
    const allowed = path.startsWith("/admin") ? user.peran === "admin"
      : path.startsWith("/kepala-sekolah") ? user.peran === "kepala_sekolah"
      : user.peran === "orang_tua";
    if (!allowed) return NextResponse.redirect(new URL(DASHBOARD_BY_ROLE[user.peran], request.url));
    if (path === "/orang-tua/pendaftaran") {
      const { data: period, error: periodError } = await database().from("periode_pendaftaran")
        .select("id_periode").lte("tanggal_mulai", jakartaDate()).gte("tanggal_akhir", jakartaDate()).maybeSingle();
      if (periodError) return new NextResponse("Layanan periode belum tersedia.", { status: 503 });
      if (!period) return NextResponse.redirect(new URL("/orang-tua?periode=tutup", request.url));
    }
    return NextResponse.next();
  } catch {
    return new NextResponse("Layanan belum tersedia. Silakan coba kembali.", { status: 503 });
  }
}
export const config = { matcher: ["/orang-tua/:path*", "/admin/:path*", "/kepala-sekolah/:path*"] };
