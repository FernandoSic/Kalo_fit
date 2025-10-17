import { useState } from 'react';
import { ToggleButton, ToggleButtonGroup, Button, Menu, MenuItem, Box, Typography } from "@mui/material";
import { useColorScheme } from "@mui/material/styles";
import FoodsSearch from "./pages/FoodsSearch";
import { useNavigate } from "react-router";

function App() {
  const { mode, setMode } = useColorScheme();
  const handleChangeColorMode = (event, newMode) => setMode(newMode);
  
  const navigate = useNavigate();
  
  // Estado y funciones del menú (mantienen la funcionalidad intacta)
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleMenuClick = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);
  const handleNavigate = (path) => () => {
    navigate(path);
    handleMenuClose();
  };

  // ESTILOS DE BOTONES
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
  
  // Color de fondo del menú
  const menuBackgroundColor = "#333";

  return (
    <Box
      sx={{
        p: 2,
        backgroundColor: "#122B2A",
        minHeight: "100vh",
        color: "white",
        maxWidth: 600,
        margin: "0 auto",
        display: 'flex',
        flexDirection: 'column',
        gap: 3, 
      }}
    >
      <Typography variant="h4" sx={{ fontWeight: 'bold', textAlign: 'center', mb: 1, color: 'white' }}>
          Main Dashboard
      </Typography>

      {/* Light/Dark Toggle and Btn "Hello World" */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Button variant="contained" sx={helloWorldButtonStyles}>
            Hello World
        </Button>
        <ToggleButtonGroup value={mode} exclusive onChange={handleChangeColorMode} size="small"
             sx={{ 
                '& .MuiToggleButtonGroup-grouped': { 
                    borderColor: '#444 !important', 
                    color: 'white' 
                },
                '& .Mui-selected': {
                    backgroundColor: '#67E67C !important', 
                    color: 'black !important'
                }
             }}
        >
          <ToggleButton value="light">Light</ToggleButton>
          <ToggleButton value="dark">Dark</ToggleButton>
          <ToggleButton value="system">System</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* FoodsSearch */}
      <FoodsSearch /> 
      
      {/* BOTÓN 'Log' (Menú) */}
      <Button 
        variant="contained" 
        sx={logButtonStyles}
        onClick={handleMenuClick}
        aria-controls={open ? 'log-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        fullWidth 
        size="large"
      >
        Log Actions
      </Button>
      
      {/* POP UP MENU FOR LOG UI BTN*/}
      <Menu
        id="log-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        MenuListProps={{
          'aria-labelledby': 'log-button',
        }}
        PaperProps={{
          sx: {
            backgroundColor: menuBackgroundColor, // Fondo oscuro (consistente)
            color: 'white',
            // ✅ CORREGIDO: Eliminamos el estilo de hover explícito. 
            // Esto fuerza el uso del color de hover predeterminado de MUI (el que ves en FoodsList.jsx).
          },
        }}
      >
        <MenuItem onClick={handleNavigate('/register-food')}>Register Food</MenuItem>
        <MenuItem onClick={handleNavigate('/foods-list')}>Foods List</MenuItem>
      </Menu>
    </Box>
  );
}
export default App;