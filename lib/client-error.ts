/** Sends a crash report to /api/client-error (at most 5 per page load). */
let sent = 0;
export function reportClientError(where: string, err: unknown) {
  if (typeof window === "undefined" || sent >= 5) return;
  sent++;
  const e = err as { message?: string; stack?: string } | undefined;
  let keys = "";
  try {
    keys = Object.keys(localStorage).filter((k) => k.startsWith("a54")).join(",");
  } catch {}
  const body = JSON.stringify({
    where,
    message: e?.message ?? String(err),
    stack: e?.stack ?? "",
    url: location.href,
    width: innerWidth,
    keys,
  });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon("/api/client-error", new Blob([body], { type: "application/json" }));
    else fetch("/api/client-error", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } });
  } catch {}
}

/** Clears this site's saved settings (theme, watchlist choices, tour flag and so on). */
export function clearSavedSettings() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith("a54")).forEach((k) => localStorage.removeItem(k));
  } catch {}
  try {
    Object.keys(sessionStorage).filter((k) => k.startsWith("a54")).forEach((k) => sessionStorage.removeItem(k));
  } catch {}
}
