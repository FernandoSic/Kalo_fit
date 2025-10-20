import { createTheme } from '@mui/material/styles';

const getThemePalette = (mode) => ({
  mode
});

export const getCustomTheme = (mode) => {
  return createTheme({
    palette: {
      ...getThemePalette(mode),
    },
    typography: {
      fontFamily: "'Roboto', 'Helvetica', 'Arial', sans-serif",
    },
  });
}
