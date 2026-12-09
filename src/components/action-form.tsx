"use client";
import { useState } from "react";
export default function ActionForm({ action, children }: { action: string; children?: React.ReactNode }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return <form onSubmit={async event => {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const form = new FormData(event.currentTarget); form.set("action", action);
      const response = await fetch("/api/action", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      window.location.reload();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Request failed."); setBusy(false); }
  }}>{children}<button disabled={busy}>{busy ? "Working…" : action}</button><p role="status">{message}</p></form>;
}
