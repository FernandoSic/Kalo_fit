import { useState, useContext, useEffect, useCallback } from "react";
import {
  ToggleButton,
  ToggleButtonGroup,
  Button,
  Menu,
  MenuItem,
  Box,
  Typography,
  AppBar,
  Avatar,
  Badge,
  Card,
  CardContent,
  Divider,
  IconButton,
  Paper,
  Slider,
  Stack,
  ThemeProvider,
  Grid,
  Chip,
  Tooltip,
  LinearProgress,
} from "@mui/material";
import { useNavigate } from "react-router";
import FoodsSearch from "./pages/FoodsSearch";
import CalorieCalculator from '../components/CalorieCalculator';
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import StarIcon from "@mui/icons-material/Star";
import WaterDropRoundedIcon from "@mui/icons-material/WaterDropRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
// Asegúrate de que este path sea correcto
import { ColorModeContext } from './Root.jsx';
import { useTheme, alpha } from "@mui/material/styles"; // Importar useTheme y alpha para acceder al modo y crear transparencias
import { backendClient } from "./api/backendClient.js";


const QUICK_AMOUNTS = [250, 500, 750];


function Donut({ size = 200, value = 50, track = "#5d7a78", bar = "#ffd166", children }) {
  const stroke = 16;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <Box sx={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={track}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          opacity={0.4}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={bar}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <Stack
        alignItems="center"
        justifyContent="center"
        sx={{ position: "absolute", inset: 0 }}
        spacing={0.5}
      >
        {children}
      </Stack>
    </Box>
  );
}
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
  const [water, setWater] = useState(1.9); // litros
  const waterGoal = 2.5;
  const waterPct = Math.round((water / waterGoal) * 100);
  const [progressWater, setProgressWater] = useState(0);
  const [totalConsumedWater, setTotalConsumedWater] = useState(0);
  const [dailyGoalWater, setDailyGoalWater] = useState(0);

    const [waterAmount, setWaterAmount] = useState("");
    const [isLoading, setIsLoading] = useState(false);
  const calories = 900;
  const caloriesGoal = 1800;
  const caloriesPct = Math.round((calories / caloriesGoal) * 100);

  const fetchWaterSummary = useCallback(async () => {
    try {

      const data = await backendClient.get('/water/summary/today');

      const consumed = data.totalConsumed || 0;
      const goal = data.dailyGoal;

      setTotalConsumedWater(consumed);
      setDailyGoalWater(goal);

      const calculatedProgress = Math.min(100, (consumed / goal) * 100);
      setProgressWater(calculatedProgress);
    } catch (error) {
      console.error("Failed to fetch water summary:", error);
    }
  }, [])

  useEffect(() => {
    fetchWaterSummary();
  }, [fetchWaterSummary]);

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
  const logWaterEntry = async (amountToLog) => {
    setIsLoading(true);
    const amount = parseFloat(amountToLog);

    if (isNaN(amount) || amount <= 0) {
      alert("Invalid water amount.");
      setIsLoading(false);
      return;
    }

    const logData = {
      amount: amount,
    };

    try {
      await backendClient.post('/water', logData)
      alert(`Successfully logged ${amountToLog} mL!`);
      setWaterAmount("");
      fetchWaterSummary();
    } catch (error) {
      console.error("Submission error:", error);
      alert("Server connection failed.");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", p: 2 }}>
      <Box
        sx={{
          mx: "auto",
          borderRadius: 3,
          overflow: "hidden",
          // bgcolor: "#0d1f1e",
          position: "relative",
        }}>
        <AppBar position="static"
          elevation={0}
          sx={{
            bgcolor: "transparent",
            p: 1.2, px: 1.5
          }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Stack direction="row" spacing={1.2} alignItems="center">
              <Avatar src="" sx={{ width: 28, height: 28 }} />
              <Typography variant="subtitle1">Jose</Typography>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                size="small"
                icon={<CalendarMonthRoundedIcon fontSize="small" />}
                label="Today"
                sx={{
                  bgcolor: "background.default",
                  color: "text.primary"
                }}
              />
              <IconButton size="small">
                <Badge variant="dot" color="primary">
                  <div style={{ width: 8, height: 8 }} />
                </Badge>
              </IconButton>
            </Stack>
          </Stack>
        </AppBar>
        <Box sx={{ px: 2, pb: 9 }}>
          {/* Monthly progress title + star */}
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1 }}>
            <Box sx={{
              flex: 1,
              height: 4,
              bgcolor: "outline.main",
              borderRadius: 99
            }} />
            <Tooltip title="Monthly progress">
              <StarIcon sx={{ color: "secondary.main" }} />
            </Tooltip>
          </Stack>
          <Typography variant="caption" sx={{ mt: 1, display: "block", textAlign: "center", color: "text.secondary" }}>
            MONTHLY PROGRESS
          </Typography>

          {/* Big calories donut */}
          <Stack alignItems="center" sx={{ mt: 1.5 }}>
            <Donut size={180} value={caloriesPct} track={theme.palette.donutTrack.main} bar={theme.palette.donutBar.main}>
              <Typography variant="subtitle2" sx={{ color: "text.secondary" }}>CALORIES</Typography>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>{calories}/{caloriesGoal}</Typography>
            </Donut>
          </Stack>
          {/* Water card */}
          <Stack direction="row" spacing={1} alignItems="center">
            <WaterDropRoundedIcon />
            <Typography variant="subtitle1">Water Intake</Typography>
          </Stack>
          <Card sx={{ mt: 2.5, bgcolor: "background.paper" }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack spacing={0.5}>
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    Water
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    {totalConsumedWater.toFixed(1)} / {dailyGoalWater}L
                  </Typography>
                </Stack>

                <Stack direction="row" alignItems="center" spacing={2}>
                  {/* Botones circulares */}
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 0.8,
                      borderRadius: 3,
                      bgcolor: "transparent",
                      borderColor: (t) => t.palette.buttonBorder.main,
                    }}
                  >
                    <Stack direction="column" alignItems="center" spacing={1.5}>
                      <IconButton
                        aria-label="sumar agua"
                        size="small"
                        onClick={() => setWater(+(water + 0.1).toFixed(1))}
                        sx={(t) => ({
                          width: 40,
                          height: 40,
                          borderRadius: "50%",
                          border: `2px solid ${t.palette.buttonBorder.main}`,
                          bgcolor: "transparent",
                          "&:hover": { bgcolor: alpha(t.palette.primary.main, 0.1), borderColor: t.palette.primary.main },
                        })}
                      >
                        <AddRoundedIcon />
                      </IconButton>

                      <IconButton
                        aria-label="restar agua"
                        size="small"
                        onClick={() => setWater(Math.max(0, +(water - 0.1).toFixed(1)))}
                        sx={(t) => ({
                          width: 40,
                          height: 40,
                          borderRadius: "50%",
                          border: `2px solid ${t.palette.buttonBorder.main}`,
                          bgcolor: "transparent",
                          "&:hover": { bgcolor: alpha(t.palette.primary.main, 0.1), borderColor: t.palette.primary.main },
                        })}
                      >
                        <RemoveRoundedIcon />
                      </IconButton>
                    </Stack>
                  </Paper>

                  {/* Contenedor del agua */}
                  <Box
                    sx={{
                      width: 60,
                      height: 150,
                      borderRadius: "30px",
                      backgroundColor: (t) => t.palette.waterContainerBg.main,
                      position: "relative",
                      overflow: "hidden",
                      border: (t) => `2px solid ${t.palette.primary.main}`,
                    }}
                  >
                    {/* El Agua */}
                    <Box
                      sx={{
                        position: "absolute",
                        bottom: 0,
                        width: "100%",
                        transition: "height 0.5s ease-in-out",
                        height: `${progressWater}%`,
                        background: (t) => `linear-gradient(to top, ${t.palette.waterGradientStart.main}, ${t.palette.waterGradientEnd.main})`,
                      }}
                    />
                    <Typography
                      sx={{
                        position: "absolute",
                        bottom: 10,
                        width: "100%",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: 10,
                        color: progressWater > 10 ? 'common.white' : 'text.secondary',
                        zIndex: 1,
                      }}
                    >
                      {`${progressWater.toFixed(1)}%`}
                    </Typography>
                  </Box>
                </Stack>

              </Stack>
      <Grid container spacing={1} sx={{
        mt:2
      }} >
        {QUICK_AMOUNTS.map((amount) => (
          <Grid key={amount}>
            <Button
              variant="outlined"
              onClick={() => logWaterEntry(amount)}
              // disabled={isLoading}
              sx={{
                color: "#67E67C",
                borderColor: "#67E67C",
                "&:hover": { borderColor: "#429d51", backgroundColor: "rgba(103, 230, 124, 0.1)" },
              }}
            >
              {amount} mL
            </Button>
          </Grid>
        ))}
      </Grid>
              <Typography variant="caption" sx={{ color: "text.secondary", display: "inline-flex", alignItems: "center", mt: 1.5 }}>
                Last time 10:45 AM
              </Typography>
            </CardContent>
          </Card>

        </Box>
      </Box>
    </Box>
  );
  // return (
  //   <Box
  //     sx={{
  //       p: 2,
  //       // 1. Usa theme.palette.background.default para el fondo principal
  //       backgroundColor: theme.palette.background.default,
  //       minHeight: "100vh",
  //       // 2. Usa theme.palette.text.primary para el color de texto
  //       color: theme.palette.text.primary,
  //       maxWidth: 600,
  //       margin: "0 auto",
  //       display: "flex",
  //       flexDirection: "column",
  //       gap: 3,
  //     }}
  //   >
  //     {/* Light/Dark Toggle y Btn "Hello World" */}
  //     <Box sx={{ display: "flex", alignItems: "center" }}>

  //       {/* <CalorieCalculator /> */}

  //       {/* ⭐️ CONEXIÓN DEL TOGGLE BUTTON CON EL CONTEXTO ⭐️ */}
  //       <ToggleButtonGroup
  //         value={currentMode} // ✅ Usa el modo actual del tema para la selección
  //         exclusive
  //         onChange={handleToggleMode} // ✅ Llama a la nueva función de manejo
  //         size="small"
  //         sx={{
  //           "& .MuiToggleButtonGroup-grouped": {
  //             // Ajusta los colores de borde y texto para que sigan el tema si lo deseas
  //             borderColor: theme.palette.divider + ' !important',
  //             color: theme.palette.text.primary,
  //           },
  //           "& .Mui-selected": {
  //             backgroundColor: "#67E67C !important", // Mantienes el color verde fijo
  //             color: "black !important",
  //           },
  //         }}
  //       >
  //         <ToggleButton value="light">Light</ToggleButton>
  //         <ToggleButton value="dark">Dark</ToggleButton>
  //         {/* <ToggleButton value="system">System</ToggleButton> */}
  //       </ToggleButtonGroup>
  //     </Box>

  //     {/* FoodsSearch */}
  //     {/* <FoodsSearch /> */}

  //     {/* BOTÓN 'Log' (Menú) */}
  //     <Button variant="contained" onClick={handleMenuClick} aria-controls={open ? "log-menu" : undefined} aria-haspopup="true" aria-expanded={open ? "true" : undefined} fullWidth size="large">
  //       Log
  //     </Button>

  //     {/* POP UP MENU FOR LOG UI BTN*/}
  //     <Menu
  //       id=""
  //       anchorEl={anchorEl}
  //       open={open}
  //       onClose={handleMenuClose}
  //       MenuListProps={{
  //         "aria-labelledby": "log-button",
  //       }}
  //       PaperProps={{
  //         sx: {
  //           // 3. Usa theme.palette.background.paper para el fondo del menú
  //           backgroundColor: theme.palette.background.paper,
  //           color: theme.palette.text.primary,
  //         },
  //       }}
  //     // ... (resto de props del menú)
  //     >
  //       <MenuItem onClick={handleNavigate("/water")}>Log Water</MenuItem>
  //       <MenuItem onClick={handleNavigate("/register-food")}>Register Food</MenuItem>
  //       <MenuItem onClick={handleNavigate("/foods-list")}>Foods List</MenuItem>
  //     </Menu>
  //   </Box>
  // );
}

export default App;
