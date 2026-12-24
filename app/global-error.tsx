"use client";

import { useEffect } from "react";
import { clearSavedSettings, reportClientError } from "@/lib/client-error";

export default function GlobalError({ error }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    reportClientError("global-error", error);
  }, [error]);
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#120d0a", color: "#f6eee6", fontFamily: "system-ui, sans-serif", padding: 24 }}>
        <div style={{ maxWidth: 420, textAlign: "center" }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: "#ff7a1a" }}>a54</div>
          <h1 style={{ fontSize: 22, margin: "12px 0 8px" }}>Something went wrong while loading</h1>
          <p style={{ color: "#bfae9f", lineHeight: 1.5, margin: "0 0 22px" }}>We&apos;ve been sent a report. Try reloading. If it happens again, reset this phone&apos;s saved a54 settings.</p>
          <button onClick={() => location.reload()} style={{ minHeight: 48, padding: "0 26px", borderRadius: 999, border: 0, background: "#ff7a1a", color: "#1a0f08", fontWeight: 800, fontSize: 16, cursor: "pointer" }}>Reload</button>
          <button onClick={() => { clearSavedSettings(); location.href = "/"; }} style={{ display: "block", margin: "14px auto 0", background: "none", border: 0, color: "#ffb27a", fontWeight: 700, fontSize: 15, cursor: "pointer", textDecoration: "underline" }}>Reset saved settings and reload</button>
        </div>
      </body>
    </html>
  );
}
