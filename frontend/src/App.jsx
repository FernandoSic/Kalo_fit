import { useState, useContext } from "react";
import { ToggleButton, ToggleButtonGroup, Button, Menu, MenuItem, Box, Typography } from "@mui/material";
import { useNavigate } from "react-router";
import FoodsSearch from "./pages/FoodsSearch";
import CalorieCalculator from '../components/CalorieCalculator';
// Asegúrate de que este path sea correcto
import { ColorModeContext } from './Root.jsx';
import { useTheme } from "@mui/material/styles"; // Importar useTheme para acceder al modo

function App() {
  // Obtener el objeto de contexto
  const colorMode = useContext(ColorModeContext);
  // Obtener el tema actual para leer el modo
  const theme = useTheme();

  // El modo actual se lee del objeto theme
  const currentMode = theme.palette.mode;

  const navigate = useNavigate();

  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleMenuClick = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);
  const handleNavigate = (path) => () => {
    navigate(path);
    handleMenuClose();
  };

  // ⭐️ FUNCIÓN PARA MANEJAR EL CAMBIO DE MODO
  // Ahora solo alternamos el modo 'light' y 'dark'.
  // El modo 'system' requiere una lógica más avanzada que no está en tu contexto simple.
  const handleToggleMode = (event, newMode) => {
    // Si el nuevo modo es null (al deseleccionar), no hagas nada.
    if (!newMode) return;

    // Si el modo clicado no es el actual, llama a la función de alternar.
    // Esto asume que tu toggleColorMode simplemente cambia entre 'light' y 'dark'.
    if (newMode !== currentMode) {
      colorMode.toggleColorMode();
    }

    // Nota: El botón "system" fue quitado para este ejemplo simple de toggle.
    // Si quieres system, debes implementar la lógica en tu Root.jsx para escuchar la preferencia del SO.
  };

  // ... (Tus estilos se mantienen)

  const logButtonStyles = {
    mt: 2,
    backgroundColor: "#67E67C",
    color: "black",
    fontWeight: "bold",
    "&:hover": { backgroundColor: "#429d51" },
  };

  const helloWorldButtonStyles = {
    backgroundColor: "#4A4A4A",
    color: "white",
    fontWeight: "bold",
    "&:hover": { backgroundColor: "#666" },
  };

  // ⚠️ UTILIZA LOS COLORES DEL TEMA para el fondo del menú y del Box principal.
  // Esto hará que cambien automáticamente al alternar el tema.

  return (
    <Box
      sx={{
        p: 2,
        // 1. Usa theme.palette.background.default para el fondo principal
        backgroundColor: theme.palette.background.default,
        minHeight: "100vh",
        // 2. Usa theme.palette.text.primary para el color de texto
        color: theme.palette.text.primary,
        maxWidth: 600,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 3,
      }}
    >
      <Typography variant="h4" sx={{ fontWeight: "bold", textAlign: "center", mb: 1, color: theme.palette.text.primary }}>
        Main Dashboard
      </Typography>

      {/* Light/Dark Toggle y Btn "Hello World" */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Button variant="contained" sx={helloWorldButtonStyles}>
          Hello World
        </Button>

        <CalorieCalculator />

        {/* ⭐️ CONEXIÓN DEL TOGGLE BUTTON CON EL CONTEXTO ⭐️ */}
        <ToggleButtonGroup
          value={currentMode} // ✅ Usa el modo actual del tema para la selección
          exclusive
          onChange={handleToggleMode} // ✅ Llama a la nueva función de manejo
          size="small"
          sx={{
            "& .MuiToggleButtonGroup-grouped": {
              // Ajusta los colores de borde y texto para que sigan el tema si lo deseas
              borderColor: theme.palette.divider + ' !important',
              color: theme.palette.text.primary,
            },
            "& .Mui-selected": {
              backgroundColor: "#67E67C !important", // Mantienes el color verde fijo
              color: "black !important",
            },
          }}
        >
          <ToggleButton value="light">Light</ToggleButton>
          <ToggleButton value="dark">Dark</ToggleButton>
          {/* <ToggleButton value="system">System</ToggleButton> */}
        </ToggleButtonGroup>
      </Box>

      {/* FoodsSearch */}
      <FoodsSearch />

      {/* BOTÓN 'Log' (Menú) */}
      <Button variant="contained" sx={logButtonStyles} onClick={handleMenuClick} aria-controls={open ? "log-menu" : undefined} aria-haspopup="true" aria-expanded={open ? "true" : undefined} fullWidth size="large">
        Log
      </Button>

      {/* POP UP MENU FOR LOG UI BTN*/}
      <Menu
        id="log-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        MenuListProps={{
          "aria-labelledby": "log-button",
        }}
        PaperProps={{
          sx: {
            // 3. Usa theme.palette.background.paper para el fondo del menú
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
          },
        }}
        // ... (resto de props del menú)
      >
        <MenuItem onClick={handleNavigate("/water")}>Log Water</MenuItem>
        <MenuItem onClick={handleNavigate("/register-food")}>Register Food</MenuItem>
        <MenuItem onClick={handleNavigate("/foods-list")}>Foods List</MenuItem>
      </Menu>
    </Box>
  );
}

export default App;
