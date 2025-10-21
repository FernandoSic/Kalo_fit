// src/main.jsx
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import App from "./App.jsx";
import Reports from "./pages/Reports.jsx";
import Home from "./pages/Home.jsx"; // la página vacía
import Log from "./pages/Log.jsx"; // la página vacía
import "./index.css";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Navigate to="/home" replace /> }, // ⬅️ redirect
      { path: "home", element: <Home /> },
      { path: "log", element: <Log /> },
      { path: "reports", element: <Reports /> },
    ],
  },
]);

createRoot(document.getElementById("root")).render(<RouterProvider router={router} />);
