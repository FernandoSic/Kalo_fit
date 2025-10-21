const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

/** /summary/aggregate (ya lo tenías) */
export async function getAggregate({ period = "day", from, to } = {}) {
  const p = new URLSearchParams();
  if (period) p.set("period", period);
  if (from) p.set("from", from);
  if (to) p.set("to", to);

  const url = `${API_BASE}/summary/aggregate?${p.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

/** /entries — robusto y con log de diagnóstico */
export async function getEntries({ from, to } = {}) {
  const p = new URLSearchParams();
  if (from) p.set("from", from);
  if (to) p.set("to", to);

  const url = `${API_BASE}/entries${p.toString() ? `?${p.toString()}` : ""}`;
  console.log("[getEntries] GET", url); // <-- LOG

  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const payload = await res.json();
  // Normaliza formas comunes: [], {rows:[]}, {items:[]}, {data:[]}
  const list = Array.isArray(payload) ? payload : payload?.rows || payload?.items || payload?.data || [];

  console.log("[getEntries] items:", Array.isArray(list) ? list.length : 0); // <-- LOG
  return list;
}
