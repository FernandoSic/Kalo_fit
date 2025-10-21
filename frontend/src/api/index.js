// src/api/index.js
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export async function getAggregate({ period = "day", from, to } = {}) {
  const p = new URLSearchParams();
  if (period) p.set("period", period);
  if (from) p.set("from", from);
  if (to) p.set("to", to);
  const res = await fetch(`${API_BASE}/summary/aggregate?${p.toString()}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

export async function getEntries({ from, to } = {}) {
  const p = new URLSearchParams();
  if (from) p.set("from", new Date(from).toISOString());
  if (to) p.set("to", new Date(to).toISOString());
  const qs = p.toString();
  const url = `${API_BASE}/entries${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, { headers: { Accept: "application/json" }, mode: "cors" });
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${url}`);
  return await res.json(); // puede ser [] o una envoltura; lo normalizaremos en el efecto
}
