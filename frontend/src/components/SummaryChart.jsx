import React, { useMemo } from "react";

/**
 * SummaryChart (estético, con ejes fijos)
 * - Eje Y fijo: 450, 400, 350, 300, 250, 200
 * - Eje X fijo: 2023, 2024, 2025
 * - Mantiene tus colores/tamaños actuales
 */
export default function SummaryChart({ data = [], height = 180 }) {
  // Ejes fijos
  const yValues = useMemo(() => [450, 400, 350, 300, 250, 200], []);
  const xLabels = useMemo(() => ["2023", "2024", "2025"], []);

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
        {/* Eje Y (valores fijos) */}
        <div
          style={{
            display: "grid",
            gridTemplateRows: `repeat(${yValues.length}, 1fr)`,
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
                fontSize: 12,
                opacity: 0.9,
              }}
            >
              {v}
            </div>
          ))}
        </div>

        {/* Área del gráfico (con grilla suave) */}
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
          {/* líneas horizontales de grilla (coinciden con Y fijo) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              gridTemplateRows: `repeat(${yValues.length}, 1fr)`,
            }}
          >
            {yValues.map((_, i) => (
              <div
                key={`grid-${i}`}
                style={{
                  borderTop: "1px dashed rgba(80, 80, 80, 0)",
                }}
              />
            ))}
          </div>

          {/* Aquí podrías dibujar la línea/área si luego lo necesitas */}
        </div>
      </div>

      {/* Eje X (abajo, fijo 2023–2025) */}
      <div
        style={{
          marginTop: 10,
          paddingLeft: 18, // compensa la columna del eje Y
          display: "grid",
          gridTemplateColumns: `repeat(${xLabels.length}, 1fr)`,
          columnGap: 8,
        }}
      >
        {xLabels.map((lbl, i) => (
          <div
            key={`x-${i}`}
            style={{
              color: "#cfcfcfff",
              fontSize: 12,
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
