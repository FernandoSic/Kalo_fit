import './App.css'
import { Button } from '@mui/material';
import { useColorScheme } from "@mui/material/styles";
import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import FoodsSearch from "./pages/FoodsSearch";

export default function App() {
  const { mode, setMode } = useColorScheme();
  const handleChangeColorMode = (event, newMode) => {
    setMode(newMode);
  };

  return (
    <>
      <Button variant="contained" color="primary">Hello World</Button>
      <ToggleButtonGroup value={mode} exclusive onChange={handleChangeColorMode}>
        <ToggleButton value="light">Light</ToggleButton>
        <ToggleButton value="dark">Dark</ToggleButton>
        <ToggleButton value="system">System</ToggleButton>
      </ToggleButtonGroup>

      {/* Aquí montas el buscador */}
      <FoodsSearch />
    </>
  );
}