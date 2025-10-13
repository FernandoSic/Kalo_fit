import React, { useState, useEffect } from "react";
import { Box, Button, TextField, MenuItem, Typography } from "@mui/material";

export default function EditFood() {
  const [foodData, setFoodData] = useState({
    name: "",
    caloriesPerGram: "",
    foodCategoryId: "",
  });
  const [categories, setCategories] = useState([]);

  // bring categories for the select input
  useEffect(() => {
    fetch("http://localhost:5000/food-categories")
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error(err));
  }, []);

  const handleChange = (field) => (e) => {
    setFoodData({ ...foodData, [field]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Actualizar alimento con:", foodData);
    // fetch put to update the food item
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" mb={2}>
        Edit Food
      </Typography>
      <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2, maxWidth: 400 }}>
        <TextField label="Food Name" value={foodData.name} onChange={handleChange("name")} required />
        <TextField label="Calories per Gram" type="number" value={foodData.caloriesPerGram} onChange={handleChange("caloriesPerGram")} required />
        <TextField select label="Category" value={foodData.foodCategoryId} onChange={handleChange("foodCategoryId")} required>
          {categories.map((cat) => (
            <MenuItem key={cat.id} value={cat.id}>
              {cat.name}
            </MenuItem>
          ))}
        </TextField>
        <Button type="submit" variant="contained">
          Update Food
        </Button>
      </Box>
    </Box>
  );
}
