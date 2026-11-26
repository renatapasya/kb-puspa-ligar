"use client";
import { useEffect, useRef, useState } from "react";
import { IDLE_SECONDS } from "@/lib/session-token";
import { Button } from "@/components/ui";

export function SessionMonitor({ initialLastSeen }: { initialLastSeen: string }) {
  const [seconds, setSeconds] = useState(IDLE_SECONDS);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const lastSeen = useRef(Date.parse(initialLastSeen));
  useEffect(() => {
    lastSeen.current = Date.parse(initialLastSeen);
    let lastAttempt = 0;
    let lastPoll = 0;
    let busy = false;
    let disposed = false;
    const controller = new AbortController();
    async function sync(touch: boolean) {
      if (busy || disposed) return;
      busy = true;
      try {
        const res = await fetch("/api/sesi", {
          method: touch ? "POST" : "GET", cache: "no-store", signal: controller.signal,
        });
        if (res.status === 401) { window.location.replace("/login?alasan=sesi"); return; }
        if (!res.ok) throw new Error();
        const value: { lastSeen: string } = await res.json();
        if (!disposed) { lastSeen.current = Date.parse(value.lastSeen); setMessage(""); }
      } catch {
        if (!disposed) setMessage("Sesi belum dapat diperiksa. Periksa koneksi Anda.");
      } finally { busy = false; }
    }
    function activity(event: Event) {
      if (!event.isTrusted || document.hidden || Date.now() - lastAttempt < 30000) return;
      lastAttempt = Date.now();
      void sync(true);
    }
    function visibility() { if (!document.hidden) void sync(false); }
    const interval = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((lastSeen.current + IDLE_SECONDS * 1000 - Date.now()) / 1000));
      setSeconds(left);
      if (!left) window.location.replace("/login?alasan=sesi");
      // GET hanya memeriksa, tidak memperpanjang aktivitas di server.
      if (!document.hidden && Date.now() - lastPoll > 30000) {
        lastPoll = Date.now(); void sync(false);
      }
    }, 1000);
    document.addEventListener("pointerdown", activity);
    document.addEventListener("keydown", activity);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      disposed = true; controller.abort(); window.clearInterval(interval);
      document.removeEventListener("pointerdown", activity);
      document.removeEventListener("keydown", activity);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [initialLastSeen]);
  async function extend() {
    setPending(true);
    try {
      const res = await fetch("/api/sesi", { method: "POST" });
      if (res.status === 401) { window.location.replace("/login?alasan=sesi"); return; }
      if (!res.ok) throw new Error();
      const value: { lastSeen: string } = await res.json();
      lastSeen.current = Date.parse(value.lastSeen);
      setSeconds(IDLE_SECONDS);setMessage("");setPending(false);
    } catch { setMessage("Sesi belum dapat diperpanjang. Coba kembali."); setPending(false); }
  }
  return <>
    {message && <p className="session-note" role="status">{message}</p>}
    {seconds <= 120 && <div className="session-warning" role="alert">
      <p>Sesi berakhir dalam {seconds} detik karena tidak ada aktivitas.</p>
      <Button type="button" onClick={extend} disabled={pending}>Tetap masuk</Button>
    </div>}
  </>;
}
