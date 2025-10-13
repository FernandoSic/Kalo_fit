import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import App from './App.jsx';
import RegisterFood from './pages/RegisterFood.jsx';
import FoodsList from './pages/FoodsList.jsx';
import EditFood from './pages/EditFood.jsx';
import FoodLog from './pages/FoodLog.jsx';
import LogDashboard from './pages/LogDashboard.jsx';
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from '@mui/material/CssBaseline';
import './index.css';

const theme = createTheme({
  colorSchemes: { dark: true },
});

const router = createBrowserRouter([
  { path: "/", element: <App /> },
  { path: "/log", element: <LogDashboard /> },
  { path: "/log/register-food", element: <RegisterFood /> },
  { path: "/log/foods-list", element: <FoodsList /> },
  { path: "/log/edit-food/:id", element: <EditFood /> },
  { path: "/log/food-log", element: <FoodLog /> },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <RouterProvider router={router} />
  </ThemeProvider>
);
