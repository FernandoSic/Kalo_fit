import React, { useState, useMemo, createContext } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { RouterProvider } from 'react-router';
import { getCustomTheme } from './theme';

// 1. Crear y exportar el Contexto del Modo de Color
export const ColorModeContext = createContext({ toggleColorMode: () => {} });

// 2. Componente principal que maneja el estado del tema
export function RootProvider({ router }) {
  const [mode, setMode] = useState('light'); // Estado inicial: 'light'

  // Lógica para alternar el modo
  const colorMode = useMemo(
    () => ({
      toggleColorMode: () => {
        setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
      },
      currentMode: mode, // Opcional: para acceder al modo actual
    }),
    [mode],
  );

  // Generar el tema basado en el estado (solo se recalcula si 'mode' cambia)
  const theme = useMemo(() => getCustomTheme(mode), [mode]);

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        {/* Aplica el background.default y resetea estilos */}
        <CssBaseline />
        {/* El RouterProvider está envuelto por el ThemeProvider */}
        <RouterProvider router={router} />
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}
