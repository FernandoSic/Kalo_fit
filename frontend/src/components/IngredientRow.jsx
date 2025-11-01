import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  TextField,
  IconButton,
  Grid,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  Divider,
  MenuItem,
  useTheme, // Necesario para acceder a theme.palette en los estilos CSS
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";

const PLACEHOLDER_UNITS = [
  { id: 1, name: "grams" },
  { id: 2, name: "milliliters" },
  { id: 3, name: "cups" },
  { id: 4, name: "tablespoons" },
];

const PLACEHOLDER_CATEGORIES = {
  1: "Vegetable",
  2: "Meat",
  3: "Grain",
  4: "Dairy",
};
// ----------------------------------------------------

const IngredientRow = ({ ingredient, updateIngredient, removeIngredient, inputStyles, filterFoodOptions, foodOptions }) => {
  const theme = useTheme();

  const [searchTerm, setSearchTerm] = useState("");
  const [filteredFoods, setFilteredFoods] = useState([]);
  const [selectedFoodName, setSelectedFoodName] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (ingredient.foodId && !selectedFoodName) {
      const food = foodOptions.find((f) => f.id === ingredient.foodId);
      if (food) {
        setSelectedFoodName(food.name);
        setSearchTerm(food.name);
      }
    }
  }, [ingredient.foodId, foodOptions, selectedFoodName]);

  useEffect(() => {
    if (searchTerm.length >= 2) {
      const results = filterFoodOptions(searchTerm);
      setFilteredFoods(results);
      setIsMenuOpen(results.length > 0);
    } else {
      setFilteredFoods([]);
      setIsMenuOpen(false);
    }
  }, [searchTerm, filterFoodOptions]);

  const handleSearchChange = (e) => {
    const newSearchTerm = e.target.value;
    setSearchTerm(newSearchTerm);

    if (newSearchTerm === "") {
      setSelectedFoodName("");
      updateIngredient(ingredient.tempId, "foodId", null);
    }
  };

  const handleFoodSelect = (food) => {
    updateIngredient(ingredient.tempId, "foodId", food.id);
    setSelectedFoodName(food.name);
    setSearchTerm(food.name);
    setIsMenuOpen(false);
  };

  const handleFocus = () => {
    if (searchTerm.length >= 2) {
      setIsMenuOpen(true);
    }
  };

  return (
    <Box sx={{ p: 1, border: "1px solid #555", borderRadius: 1, position: "relative" }}>
      <Grid container spacing={2} alignItems="flex-start">
        <Grid item xs={12}>
          <Box
            sx={{
              py: 0,
            }}
          >
            <Grid
              container
              spacing={2}
              alignItems="center"
              justifyContent="space-between"
              sx={{
                py: 0,
                mb: 0,
              }}
            >
              <Grid item xs={12} sm={12}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Search foods..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  onFocus={handleFocus}
                  size="small"
                  label={ingredient.foodId ? "Selected Food" : "Food Name"}
                  required
                  sx={{
                    width: "100%",
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: "#122B2A",
                      color: "white",
                      "& fieldset": { borderColor: theme.palette.outlineVariant.main || "#555" },
                      "&:hover fieldset": { borderColor: theme.palette.outline.main || "#777" },
                    },
                    // focused outline
                    "& .Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: `#67E67C !important`,
                    },
                    "& .MuiInputBase-input::placeholder": { color: theme.palette.text.secondary || "#aaa", opacity: 1 },
                    "& .MuiInputLabel-root": {
                      color: "#aaa !important",
                    },
                    "& .Mui-focused .MuiInputLabel-root": {
                      color: "#67E67C",
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: theme.palette.text.secondary || "#aaa" }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>
          </Box>
        </Grid>

        {isMenuOpen && filteredFoods.length > 0 && (
          <Box
            sx={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              zIndex: 10,
              backgroundColor: theme.palette.background.default || "#122B2A",
              border: `1px solid ${theme.palette.outline.main || "#777"}`,
              borderRadius: 1,
              mt: 1,
              maxHeight: 300,
              overflowY: "auto",
              boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.5)",
            }}
          >
            <List disablePadding>
              {filteredFoods.map((food) => (
                <div key={food.id}>
                  <ListItem alignItems="flex-start" sx={{ py: 1.5, "&:hover": { backgroundColor: "rgba(103, 230, 124, 0.1)" }, cursor: "pointer" }} onClick={() => handleFoodSelect(food)}>
                    <ListItemText
                      primary={
                        <Typography variant="subtitle1" sx={{ color: "text.primary", fontWeight: "medium" }}>
                          {food.name}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {`${PLACEHOLDER_CATEGORIES[food.foodCategoryId] || "Custom"} • ${food.caloriesPerGram} Cal/g`}
                        </Typography>
                      }
                    />
                  </ListItem>
                  <Divider component="li" sx={{ backgroundColor: theme.palette.outlineVariant.main || "#444" }} />
                </div>
              ))}
            </List>
          </Box>
        )}

        <Grid item xs={12} sm={5}>
          <TextField label="Quantity" type="number" fullWidth value={ingredient.quantity} onChange={(e) => updateIngredient(ingredient.tempId, "quantity", e.target.value)} required inputProps={{ min: 0.1, step: "any" }} sx={inputStyles} />
        </Grid>

        <Grid item xs={12} sm={5}>
          <TextField select label="Unit" fullWidth value={ingredient.unitId || ""} onChange={(e) => updateIngredient(ingredient.tempId, "unitId", e.target.value)} required sx={inputStyles}>
            <MenuItem value="">
              <em>Select Unit</em>
            </MenuItem>
            {PLACEHOLDER_UNITS.map((unit) => (
              <MenuItem key={unit.id} value={unit.id}>
                {unit.name}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid item xs={12} sm={2} sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
          <IconButton onClick={() => removeIngredient(ingredient.tempId)} sx={{ color: "#F44336", "&:hover": { backgroundColor: "rgba(244, 67, 54, 0.1)" } }} aria-label="remove ingredient">
            <DeleteIcon />
          </IconButton>
        </Grid>
      </Grid>
    </Box>
  );
};

export default IngredientRow;
