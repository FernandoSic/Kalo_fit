import dayjs from "dayjs";

export default function MetricList({ items }) {
  return (
    <div style={{ marginTop: 12 }}>
      {items.map((it, i) => (
        <div
          key={i}
          style={{
            background: "#152623",
            borderRadius: 12,
            padding: "12px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <div style={{ color: "#e5e7eb" }}>{dayjs(it.date).format("MMM D, YYYY")}</div>
          <div style={{ color: "#f8fafc", fontWeight: 600 }}>{it.value} kcal</div>
        </div>
      ))}
    </div>
  );
}
