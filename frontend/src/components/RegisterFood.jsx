import { useState } from "react";
import { Box, Typography, TextField, Button } from "@mui/material";

const RegisterFood = () => {
  const [food, setFood] = useState("");
  const [grams, setGrams] = useState("");
  const [tags, setTags] = useState("");
  const [time, setTime] = useState("");

  const handleRegister = async () => {
    // Convertir time a HH:MM:SS
    const formattedTime = time.length === 5 ? time + ":00" : time;

    const data = {
      food, // esto se mapea a 'name' en el backend
      grams: parseInt(grams, 10), // asegurar que sea número
      tags,
      time: formattedTime,
    };

    try {
      const response = await fetch("http://localhost:5000/foods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        alert("New Food Registered Successfully!");
        setFood("");
        setGrams("");
        setTags("");
        setTime("");
      } else {
        alert("Error registering food.");
      }
    } catch (error) {
      console.error(error);
      alert("Server connection error");
    }
  };

  return (
    <Box sx={{ maxWidth: 500, margin: "0 auto", padding: 2 }}>
      <Typography variant="h5" gutterBottom>
        Register New Food
      </Typography>

      <TextField label="Food Name" fullWidth margin="normal" value={food} onChange={(e) => setFood(e.target.value)} />

      <TextField label="Quantity (grams)" type="number" fullWidth margin="normal" value={grams} onChange={(e) => setGrams(e.target.value)} />

      <TextField label="Tags" fullWidth margin="normal" value={tags} onChange={(e) => setTags(e.target.value)} />

      <TextField
        label="Time"
        type="time"
        fullWidth
        margin="normal"
        value={time}
        onChange={(e) => setTime(e.target.value)}
        InputLabelProps={{
          shrink: true,
        }}
      />
      <Button variant="contained" color="primary" fullWidth sx={{ mt: 2 }} onClick={handleRegister}>
        Register
      </Button>
    </Box>
  );
};

export default RegisterFood;
