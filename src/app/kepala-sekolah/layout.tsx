import type { ReactNode } from "react";
import { requireUser } from "@/lib/session";
import { Shell } from "@/components/shell";
export default async function Layout({ children }: { children: ReactNode }) {
  return <Shell user={await requireUser(["kepala_sekolah"])}>{children}</Shell>;
}
