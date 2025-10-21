// TopBar.jsx
const BellIcon = (props) => (
  <svg viewBox="0 0 24 24" width="25" height="25" fill="none" {...props}>
    <path d="M15 17H9c-1.1 0-2-.9-2-2v-3.2c0-2.7 1.8-4.9 4.3-5.5V5a1.7 1.7 0 0 1 3.4 0v1.3c2.5.6 4.3 2.8 4.3 5.5V15c0 1.1-.9 2-2 2ZM12 21a2.2 2.2 0 0 0 2.2-2.2h-4.4A2.2 2.2 0 0 0 12 21Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function TopBar() {
  const rootStyle = {
    position: "sticky",
    top: 0,
    zIndex: 100,
    background: "rgba(10, 26, 24, 0.10)", // ~10% opacidad
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",

    // mantiene tu layout y tamaños
    paddingTop: "calc(16px + env(safe-area-inset-top, 0px))",
    paddingBottom: "12px",
    paddingLeft: "8px",
    paddingRight: "8px",
    display: "flex",
    alignItems: "center",
  };

  const leftStyle = {
    display: "flex",
    alignItems: "center",
    gap: 12,
  };

  const nameStyle = { color: "#e2e8f0", fontWeight: 600 };

  const actionsStyle = {
    marginLeft: "auto",
    display: "flex",
    alignItems: "center",
    gap: 8,
  };

  const btnStyle = {
    position: "relative",
    width: 34,
    height: 34,
    border: "none",
    borderRadius: 999,
    display: "grid",
    placeItems: "center",
    background: "transparent",
    color: "#ffffff",
    cursor: "pointer",
  };

  // “puntito” de no leídas (oculto por defecto)
  const dotStyle = {
    position: "absolute",
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 999,
    background: "#ffffffff",
    boxShadow: "0 0 0 2px #0b1513",
    display: "none",
  };

  return (
    <div style={rootStyle}>
      {/* Izquierda: avatar + nombre */}
      <div style={leftStyle}>
        <img src="https://i.pravatar.cc/64" alt="avatar" style={{ width: 40, height: 40, borderRadius: "9999px" }} />
        <div style={nameStyle}>Jose</div>
      </div>

      {/* Derecha: campanita */}
      <div style={actionsStyle}>
        <button type="button" aria-label="Notifications" title="Notifications" style={btnStyle} onClick={() => console.log("open notifications")} onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255, 255, 255, 0)")} onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
          <BellIcon />
          <span style={dotStyle} />
        </button>
      </div>
    </div>
  );
}
