import React, { useMemo } from "react";
import { useTheme, alpha } from '@mui/material/styles';

export default function SummaryChart({ height = 180 }) {
  const theme = useTheme();
  // Ejes fijos
  const yValues = useMemo(() => [450, 400, 350, 300, 250, 200], []);
  const xLabels = useMemo(() => ["2023", "2024", "2025"], []);

  return (
    <div
      style={{
        background: theme.palette.surfacePrimary.main,
        border: `1px solid ${theme.palette.outlineVariant.main}`,
        borderRadius: 14,
        padding: 18,
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "12px 1fr",
          columnGap: 8,
          alignItems: "stretch",
        }}
      >
        {/* Eje Y */}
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
                color: theme.palette.text.primary,
                fontSize: 12,
                opacity: 0.9,
              }}
            >
              {v}
            </div>
          ))}
        </div>

        {/* Área del gráfico */}
        <div
            style={{
              position: 'relative',
              height,
              borderRadius: 10,
              background: 'transparent',
              border: `1px solid ${alpha(theme.palette.outline.main, 0)}`,
              overflow: 'hidden',
            }}
        >
          {/* líneas horizontales de grilla */}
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
                  borderTop: `1px dashed ${alpha(theme.palette.outline.main, 0.12)}`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Eje X */}
      <div
        style={{
          marginTop: 10,
          paddingLeft: 18,
          display: "grid",
          gridTemplateColumns: `repeat(${xLabels.length}, 1fr)`,
          columnGap: 8,
        }}
      >
        {xLabels.map((lbl, i) => (
          <div
            key={`x-${i}`}
            style={{
              color: theme.palette.text.primary,
              fontSize: 12,
              textAlign: 'center',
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
