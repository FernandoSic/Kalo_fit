import { ToggleButton, ToggleButtonGroup, Button } from "@mui/material";
import { useColorScheme } from "@mui/material/styles";

function App() {
  const { mode, setMode } = useColorScheme();
  const handleChangeColorMode = (event, newMode) => setMode(newMode);

  return (
    <>
      {/* Light/Dark Toggle */}
      <ToggleButtonGroup value={mode} exclusive onChange={handleChangeColorMode}>
        <ToggleButton value="light">Light</ToggleButton>
        <ToggleButton value="dark">Dark</ToggleButton>
        <ToggleButton value="system">System</ToggleButton>
      </ToggleButtonGroup>

      {/* Button for Log UI */}
      <Button variant="contained" sx={{ mt: 2 }} onClick={() => (window.location.href = "/log")}>
        Log
      </Button>
    </>
  );
}

export default App;
