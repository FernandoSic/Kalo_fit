import { useState } from "react";
import { Box, Typography, TextField, Button } from "@mui/material";


const RegisterFood = () => {
  const [food, setFood] = useState("");
  const [caloriesPerGram, setCaloriesPerGram] = useState("");
  const [category, setCategory] = useState("");

  // set values to send to backend
  const user = "dina"; // temp, will be replaced by token
  const personal = true; // true by default, user created it

  const handleRegister = async () => {
    const data = {
      user,
      food,
      caloriesPerGram: parseInt(caloriesPerGram, 10),
      category,
      personal,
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
        setCaloriesPerGram("");
        setCategory("");
      } else {
        const err = await response.json();
        alert("Error registering food: " + (err.error || "Unknown error"));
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

      <TextField label="Calories per gram" type="number" fullWidth margin="normal" value={caloriesPerGram} onChange={(e) => setCaloriesPerGram(e.target.value)} />

      <TextField label="Category" fullWidth margin="normal" value={category} onChange={(e) => setCategory(e.target.value)} />

      {/* Campos ocultos enviados al backend */}
      <input type="hidden" value={user} />
      <input type="hidden" value={personal} />

      <Button variant="contained" color="primary" fullWidth sx={{ mt: 2 }} onClick={handleRegister}>
        Register
      </Button>
    </Box>
  );
};

export default RegisterFood;
