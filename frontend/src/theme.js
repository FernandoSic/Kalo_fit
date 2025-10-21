import { lightGreen, orange } from '@mui/material/colors';
import { createTheme } from '@mui/material/styles';
import { m } from 'framer-motion';

const getThemePalette = (mode) => ({
  mode,
  background: {
    default: mode === 'light' ? '#C1CCCC' : '#122B2A',
    paper: mode === 'light' ? '#C1CCCC' : '#122B2A',
  },
  onBackground: {
    main: mode === 'light' ? '#0D1220' : '#b3b3b3',
  },
  onBackgroundVariant: {
    main: mode === 'light' ? '#b3b3b3' : '#6E7179',
  },
  primary:{
    main: mode === 'light' ? '#35CC8C' : '#67E67C',
  },
  onPrimary: {
    main: mode === 'light' ? '#000000' : '#242833',
  },
  secondary:{
    main: "#AA9BD2",
  },
  surfacePrimary: {
    main: mode === 'light' ? '#E3E7E6' : '#242833',
  },
  onSurfacePrimary: {
    main: mode === 'light' ? '#0D1220' : '#E6E6E6',
  },
  surfaceVariant: {
    main: mode === 'light' ? '#D1D5D4' : '#3E414D',
  },
  onSurfaceVariant: {
    main: mode === 'light' ? '#4A5251' : '#808080',
  },
  outline: {
    main: mode === 'light' ? '#707070' : '#6E7179',
  },
  outlineVariant: {
    main: mode === 'light' ? '#D1D5D4' : '#242833',
  },
  boottonBarContainer: {
    main: mode === 'light' ? '#E3E7E6' : '#073622',
  },
  navigationItem: {
    main: mode === 'light' ? '#FFFFFF' : '#49D199',
  },
  read:{
    main: mode === 'light' ? '#FF0000' : '#B24F58',
  },
  orange: {
    main: mode === 'light' ? orange[500] : '#CB7F5B',
  },
  lightGreen: {
    main: mode === 'light' ? lightGreen[500] : '#41FFBB',
  },
  green: {
    main: mode === 'light' ? '#008000' : '#2DAE77',
  },
  danger:{
    main: mode === 'light' ? '#B00020' : '#FE7B72',
  }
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
