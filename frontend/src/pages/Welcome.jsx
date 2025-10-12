import { Box, Button, Paper, Typography } from "@mui/material";
import Logo from "../assets/logo.svg"; // Importa tu SVG como componente React

export function Welcome() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        position: "relative",
        bgcolor: "background.default",
        px: 2,
      }}
    >
      {/* Logo centrado */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexGrow: 1,
          flexDirection: "column",
        }}
      >
        <Box
          component="img"
          src={Logo}
          alt="App logo"
          sx={{ width: 160, height: 'auto', maxWidth: '60%' }}
        />
        {/* Texto debajo del logo */}
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Welcome
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 300 }}>
          Start or sign in to your account
        </Typography>
      </Box>

      <Paper
        elevation={8}
        sx={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          //borderTopLeftRadius: 16,
          //borderTopRightRadius: 16,
          p: 2,
          pb: `calc(16px + env(safe-area-inset-bottom))`, // soporte para iPhone notch
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <Button
            variant="contained"
            color="primary"
            size="large"
            fullWidth
            sx={{
              borderRadius: 2,
              py: 1.5,
              fontWeight: "bold",
              textTransform: "none",
            }}
          >
            Start
          </Button>

          <Box
            sx={{
              textAlign: "center",
              fontSize: 14,
              color: "text.secondary",
            }}
          >
            Already have an account? Sign In
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
