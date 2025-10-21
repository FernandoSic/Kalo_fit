import { Outlet } from "react-router-dom";
import TopBar from "./components/TopBar.jsx";
import BottomNav from "./components/BottomNav.jsx";
import "./App.css";

export default function App() {
  return (
    <div className="app">
      <TopBar />
      {/* role="main" por accesibilidad; padding-bottom opcional si NO usas el padding en body */}
      <main className="content" role="main">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
