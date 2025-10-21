import React, { useMemo } from "react";

/**
 * SummaryChart (estético)
 * - Sin título interno.
 * - Eje Y a la izquierda (valores).
 * - Eje X abajo (etiquetas).
 * - Área del gráfico con grilla suave.
 * - No dibuja la línea todavía.
 *
 * Props:
 *  - data: [{ bucket: string|Date, value: number }]
 *  - yTicks: cantidad de marcas en Y (default 5)
 *  - height: alto del área interna (default 180)
 */
export default function SummaryChart({ data = [], yTicks = 5, height = 180 }) {
  // Cálculo simple de máximos para “maquetar” las marcas
  const { yMax, xLabels } = useMemo(() => {
    const max = Math.max(...[0, ...data.map((d) => Number(d.value) || 0)]);
    // redondeo simple a múltiplos “bonitos”
    const niceMax = Math.ceil(max / 10) * 10 || 100;

    // si no hay data, X muestra 4 labels de ejemplo
    const labels = data.length ? data.map((d) => formatXLabel(d.bucket)) : ["2021", "2022", "2023", "2024"];

    return { yMax: niceMax, xLabels: labels };
  }, [data]);

  // Valores en Y (descendentes)
  const yValues = useMemo(() => {
    const arr = [];
    for (let i = yTicks; i >= 0; i--) {
      arr.push(Math.round((yMax * i) / yTicks));
    }
    return arr;
  }, [yMax, yTicks]);

  return (
    <div
      style={{
        background: "#242833",
        border: "1px solid rgba(22, 50, 43, 0.7)",
        borderRadius: 14,
        padding: 18,
      }}
    >
      {/* Contenedor gráfico: Y a la izq + área del gráfico */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "12px 1fr",
          columnGap: 8,
          alignItems: "stretch",
        }}
      >
        {/* Eje Y (valores) */}
        <div
          style={{
            display: "grid",
            gridTemplateRows: `repeat(${yTicks + 1}, 1fr)`,
            height,
          }}
        >
          {yValues.map((v, i) => (
            <div
              key={`y-${i}`}
              style={{
                display: "flex",
                alignItems: i === 0 ? "flex-start" : i === yValues.length - 1 ? "flex-end" : "center",
                justifyContent: "flex-end",
                color: "#cfcfcfff",
                fontSize: 10,
                opacity: 0.9,
              }}
            >
              {v}
            </div>
          ))}
        </div>

        {/* Área del gráfico (con grilla) */}
        <div
          style={{
            position: "relative",
            height,
            borderRadius: 10,
            background: "linear-gradient(180deg, rgba(62, 71, 69, 0) 0%, rgba(56, 56, 56, 0) 100%)",
            border: "1px solid hsla(165, 39%, 14%, 0.00)",
            overflow: "hidden",
          }}
        >
          {/* líneas horizontales de grilla */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              gridTemplateRows: `repeat(${yTicks + 1}, 1fr)`,
            }}
          >
            {Array.from({ length: yTicks + 1 }).map((_, i) => (
              <div
                key={`grid-${i}`}
                style={{
                  borderTop: "1px dashed rgba(80, 80, 80, 0)",
                }}
              />
            ))}
          </div>

          {/* AQUÍ luego dibujaremos la línea del gráfico */}
        </div>
      </div>

      {/* Eje X (abajo) */}
      <div
        style={{
          marginTop: 10,
          paddingLeft: 18, // compensa la columna del eje Y
          display: "grid",
          gridTemplateColumns: `repeat(${xLabels.length || 4}, 1fr)`,
          columnGap: 8,
        }}
      >
        {(xLabels.length ? xLabels : ["2021", "2022", "2023", "2024"]).map((lbl, i) => (
          <div
            key={`x-${i}`}
            style={{
              color: "#cfcfcfff",
              fontSize: 10,
              textAlign: "center",
              opacity: 0.9,
            }}
          >
            {lbl}
          </div>
        ))}
      </div>
    </div>
  );
}

function formatXLabel(v) {
  try {
    const d = new Date(v);
    if (!isNaN(d.getTime())) {
      // si hay año distinto de hoy, mostramos año, si no, mes/día
      return d.getFullYear().toString();
    }
  } catch {}
  return String(v);
}
