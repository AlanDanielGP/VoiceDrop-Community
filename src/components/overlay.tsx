"use client";
import { useEffect, useRef, useState } from "react";
export default function Overlay({ token }: { token: string }) {
  const [event, setEvent] = useState<{ id: string; media: string } | null>(null);
  const [error, setError] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (event) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const response = await fetch(`/api/overlay/${token}`, { cache: "no-store" });
        if (!response.ok) throw new Error("Overlay unavailable.");
        const next = await response.json();
        if (!cancelled && next) { setEvent(next); return; }
      } catch { if (!cancelled) setError("Connection failed. Retrying…"); }
      if (!cancelled) timer = setTimeout(poll, 2000);
    }
    void poll();
    return () => { cancelled = true; clearTimeout(timer); };
  }, [event, token]);
  return <div className="overlay">{event && <video ref={video} src={event.media} autoPlay playsInline controls onEnded={async () => {
    try {
      const response = await fetch(`/api/overlay/${token}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: event.id }) });
      if (!response.ok) throw new Error();
      setError(""); setEvent(null);
    } catch { setError("Acknowledgement failed. Reload to retry after the lease expires."); }
  }} onError={() => setError("Media failed. Reload to retry after two minutes.")} />}{error && <p role="alert">{error}</p>}{event && <button onClick={() => { void video.current?.play().catch(() => setError("Enable autoplay in the browser or OBS.")); }}>Enable playback</button>}</div>;
}
