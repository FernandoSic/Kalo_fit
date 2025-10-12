import React from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  TextField,
  InputAdornment,
  IconButton as MuiIconButton,
  Button,
  Link,
} from "@mui/material";
import {
  ArrowBackIosNew,
  Mail,
  Lock,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { useNavigate } from "react-router";

export function Login() {
  const navigate = useNavigate();
  const [values, setValues] = React.useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = React.useState(false);

  const handleChange = (field) => (e) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Logging in with:", values);
  };

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      {/* 🔹 Encabezado con botón de volver */}
      <AppBar
        position="static"
        elevation={0}
        color="transparent"
        sx={{ pt: 1 }}
      >
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={() => navigate("/welcome")}
            aria-label="back"
          >
            <ArrowBackIosNew />
          </IconButton>
          <Typography
            variant="h6"
            component="div"
            sx={{ flexGrow: 1, textAlign: "center", mr: 4 }}
          >
            Sign In
          </Typography>
        </Toolbar>
      </AppBar>

      {/* 🔹 Contenido principal */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          px: 2,
          py: 3,
          // Fill available height minus bottom fixed controls so content can
          // be centered vertically on mobile while keeping bottom button area
          // visible.
          minHeight: `calc(100vh - 96px)`,
          justifyContent: "center",
        }}
      >
        {/* Campos de entrada */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            width: "100%",
            maxWidth: 360,
          }}
        >
          <TextField
            label="Email"
            type="email"
            value={values.email}
            onChange={handleChange("email")}
            fullWidth
            required
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Mail />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Password"
            type={showPassword ? "text" : "password"}
            value={values.password}
            onChange={handleChange("password")}
            fullWidth
            required
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <MuiIconButton
                    onClick={() => setShowPassword((s) => !s)}
                    edge="start"
                    tabIndex={-1}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </MuiIconButton>
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <Lock />
                </InputAdornment>
              ),
            }}
          />
        </Box>
      </Box>

      {/* 🔹 Botón inferior y enlace */}
      <Box
        sx={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          p: 2,
          pb: `calc(16px + env(safe-area-inset-bottom))`,
          bgcolor: "background.paper",
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
        }}
      >
        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          sx={{
            borderRadius: 2,
            py: 1.5,
            fontWeight: "bold",
            textTransform: "none",
          }}
        >
          Sign In
        </Button>

        <Box sx={{ textAlign: "center", mt: 2 }}>
          <Link
            href="#"
            underline="hover"
            variant="body2"
            color="primary"
            sx={{ fontWeight: 500 }}
          >
            Forgot your password?
          </Link>
        </Box>
      </Box>

      <Box sx={{ height: 96 }} />
    </Box>
  );
}
