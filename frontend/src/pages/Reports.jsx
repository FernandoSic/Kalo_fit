import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import SummaryChart from "../components/SummaryChart";
import MetricList from "../components/MetricList";
import { getAggregate, getEntries } from "../api";

export default function ReportsPage() {
  // dejamos period fijo en "day" para no exponer el selector
  const [period] = useState("day");

  // rango seleccionado en la UI
  const [range, setRange] = useState("beginning");
  const [from, setFrom] = useState(dayjs().subtract(3, "year").startOf("year").toISOString());
  const [to, setTo] = useState(dayjs().endOf("day").add(1, "millisecond").toISOString());

  const [rows, setRows] = useState([]);
  const [totals, setTotals] = useState(null);
  const [loading, setLoading] = useState(false);

  // --- NUEVO: estado para Results (entradas crudas) ---
  const [entries, setEntries] = useState([]);
  const [loadingEntries, setLoadingEntries] = useState(false);

  // aplica los rangos predefinidos
  const applyRange = (value) => {
    setRange(value);
    const now = dayjs();
    if (value === "beginning") {
      setFrom(now.subtract(3, "year").startOf("year").toISOString());
      setTo(now.endOf("day").add(1, "millisecond").toISOString());
    } else if (value === "year") {
      setFrom(now.startOf("year").toISOString());
      setTo(now.endOf("year").add(1, "millisecond").toISOString());
    } else if (value === "30d") {
      setFrom(now.subtract(30, "day").startOf("day").toISOString());
      setTo(now.endOf("day").add(1, "millisecond").toISOString());
    } else if (value === "7d") {
      setFrom(now.subtract(7, "day").startOf("day").toISOString());
      setTo(now.endOf("day").add(1, "millisecond").toISOString());
    }
  };

  // agregado (aggregate)
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await getAggregate({ period, from, to });
        setRows(res.buckets || []);
        setTotals(res.totals || null);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [period, from, to]);

  // --- NUEVO: cargar “Results” (entradas) ---
  useEffect(() => {
    (async () => {
      setLoadingEntries(true);
      try {
        let payload = await getEntries({ from, to });

        // Normaliza diferentes formas de respuesta: [], {rows:[]}, {items:[]}, {data:[]}
        let list = Array.isArray(payload) ? payload : payload?.rows || payload?.items || payload?.data || [];

        // 🔎 Fallback de diagnóstico: si vino vacío con filtros, intenta sin filtros
        if (!list || list.length === 0) {
          const payloadAll = await getEntries({});
          list = Array.isArray(payloadAll) ? payloadAll : payloadAll?.rows || payloadAll?.items || payloadAll?.data || [];
        }

        // orden descendente por fecha
        list.sort((a, b) => dayjs(b.loggedAt).valueOf() - dayjs(a.loggedAt).valueOf());

        setEntries(list);

        console.log("Results ->", { from, to, count: list.length });
      } catch (e) {
        console.error(e);
        setEntries([]);
      } finally {
        setLoadingEntries(false);
      }
    })();
  }, [from, to]);

  const chartData = useMemo(() => rows.map((r) => ({ bucket: r.bucket, value: r.calories })), [rows]);

  const listData = useMemo(
    () =>
      rows
        .slice()
        .sort((a, b) => dayjs(b.bucket).valueOf() - dayjs(a.bucket).valueOf())
        .map((r) => ({ date: r.bucket, value: r.calories })),
    [rows]
  );

  return (
    <div style={{ minHeight: "90vh", background: "#122B2A", paddingBottom: 80 }}>
      {/* El TopBar ya lo renderiza App.jsx */}

      <div style={{ padding: "0 16px" }}>
        {/* Header compacto: título a la izq y rango a la der */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            margin: "8px 0 12px",
          }}
        >
          <h3 style={{ margin: 6, color: "#cfcfcfff", fontWeight: 400, fontSize: 12 }}>Weight</h3>

          <select
            value={range}
            onChange={(e) => applyRange(e.target.value)}
            style={{
              background: "rgba(21, 38, 35, 0)",
              color: "#cfcfcfff",
              border: "1px solid rgba(28, 58, 51, 0)",
              borderRadius: 10,
              padding: "8px 12px",
              fontSize: 11,
              fontWeight: 200,
              outline: "none",
            }}
          >
            <option value="beginning">From beginning</option>
            <option value="year">This year</option>
            <option value="30d">Last 30 days</option>
            <option value="7d">Last 7 days</option>
          </select>
        </div>

        {/* Chart sin label interno de rango */}
        <SummaryChart data={chartData} title="Weight" showSubtitle={false} />

        {totals && (
          <div style={{ marginTop: 12, color: "#cbd5e1", fontSize: 14 }}>
            <span style={{ marginRight: 16 }}>
              Total: <b style={{ color: "#f1f5f9" }}>{totals.calories}</b> kcal
            </span>
            <span>
              Avg/day: <b style={{ color: "#f1f5f9" }}>{totals.avgPerDay}</b> kcal
            </span>
          </div>
        )}

        {loading ? <div style={{ color: "#94a3b8", marginTop: 24 }}>Loading…</div> : <MetricList items={listData} />}

        {/* -------------------- NUEVO: RESULTS -------------------- */}
        <section style={{ marginTop: 18 }}>
          {/* Header Results + botón + */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 10,
            }}
          >
            <h4 style={{ margin: 0, color: "#cfcfcfff", fontSize: 12, fontWeight: 400, padding: 4 }}>Results</h4>
            <button
              onClick={() => alert("Add entry (demo)")}
              aria-label="Add result"
              title="Add result"
              style={{
                border: "none",
                background: "rgba(26, 46, 41, 0)",
                color: "#ffffffff",
                width: 28,
                height: 28,
                borderRadius: 0,
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
                boxShadow: "inset 0 0 0 1px rgba(184, 246, 205, 0)",
                lineHeight: 1,
                fontSize: 21,
                fontWeight: 100,
              }}
            >
              +
            </button>
          </div>

          {/* Lista de entradas */}
          {loadingEntries ? (
            <div style={{ color: "#94a3b8" }}>Loading…</div>
          ) : entries.length === 0 ? (
            <div style={{ color: "#94a3b8", fontSize: 12 }}>No results in this range.</div>
          ) : (
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
              {entries.map((e) => {
                const when = dayjs(e.loggedAt);
                const label = when.format("MMM D, YYYY");
                const value = typeof e.calories === "number" ? `${e.calories} kcal` : e.calories ?? "";

                return (
                  <li
                    key={e.id}
                    style={{
                      background: "#152623",
                      borderRadius: 12,
                      padding: "12px 14px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      color: "#dbe7e2",
                      boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.04)",
                    }}
                  >
                    <span style={{ fontSize: 13, color: "#e9f7f0" }}>{label}</span>
                    <span style={{ fontSize: 13, color: "#c9e6dc" }}>{value}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        {/* ------------------ FIN RESULTS ------------------ */}
      </div>
    </div>
  );
}
