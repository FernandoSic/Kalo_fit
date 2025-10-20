import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Box, Typography, Button, List, ListItem, ListItemText, ListItemSecondaryAction, IconButton, Menu, MenuItem, Divider, TextField, InputAdornment, Grid } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

const BASE = import.meta.env.VITE_API_BASE_URL;

const FoodsList = () => {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState({});
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedFood, setSelectedFood] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const navigate = useNavigate();

  // Fetching and state management functions
  const fetchFoods = async () => {
    try {
      const res = await fetch(`${BASE}/foods`);
      const data = await await res.json();
      setFoods(data);
    } catch (error) {
      console.error("Error fetching foods", error);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${BASE}/food-categories`);
      const data = await res.json();
      const catMap = {};
      data.forEach((cat) => {
        catMap[cat.id] = cat.name;
      });
      setCategories(catMap);
    } catch (error) {
      console.error("Error fetching categories", error);
    }
  };

  useEffect(() => {
    fetchFoods();
    fetchCategories();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("¿Are you sure you want to delete this food item?")) return;
    try {
      const res = await fetch(`${BASE}/foods/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchFoods();
        alert("Food item deleted successfully.");
      } else alert("Error deleting food item.");
    } catch (error) {
      console.error(error);
      alert("Server error.");
    }
  };

  const filteredFoods = foods.filter((food) => food.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const customFoodCount = foods.filter((food) => food.isCustom === true).length;

  const handleMenuClick = (event, food) => {
    setAnchorEl(event.currentTarget);
    setSelectedFood(food);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedFood(null);
  };
  const handleEdit = () => {
    if (selectedFood) navigate(`/edit-food/${selectedFood.id}`);
    handleMenuClose();
  };
  const handleDeleteClick = () => {
    if (selectedFood) handleDelete(selectedFood.id);
    handleMenuClose();
  };

  return (
    <Box
      sx={{
        p: 2,
        backgroundColor: "#122B2A",
        minHeight: "100vh",
        color: "white",
        maxWidth: 600,
        margin: "0 auto",
      }}
    >
      {/* Navigation arrows */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <IconButton color="inherit" onClick={() => navigate(-1)}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h6" sx={{ fontWeight: "bold" }}>
          Foods List
        </Typography>
        <Button
          variant="contained"
          onClick={() => navigate(`/register-food`)}
          size="small"
          sx={{
            backgroundColor: "#67E67C",
            color: "black",
            fontWeight: "bold",
            "&:hover": { backgroundColor: "#429d51" },
            py: 0.5,
          }}
        >
          ADD NEW
        </Button>
      </Box>

      {/* TOTAL CUSTOM ITEMS, SEARCH BAR */}
      <Grid
        container
        spacing={2}
        alignItems="center"
        justifyContent="space-between"
        sx={{
          py: 2,
          borderBottom: "1px solid #444", // LINES - CSS
          mb: 2,
        }}
      >
        <Grid item xs={12} sm={8}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search foods..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            sx={{
              width: "100%",
              "& .MuiOutlinedInput-root": {
                backgroundColor: "#122B2A", // SEARCH BAR BACKGROUND - CSS
                color: "white",
                "& fieldset": { borderColor: "#AAA" }, // SEARCH BORDER COLOR - CSS
                "&:hover fieldset": { borderColor: "#777" }, // HOVER SEARCH BORDER COLOR - CSS
              },
              // ✅ AÑADIDO: Estilo para el borde cuando está enfocado (activo)
              "& .Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: "#67E67C !important",
              },
              "& .MuiInputBase-input::placeholder": { color: "#aaa", opacity: 1 }, // PLACEHOLDER SEARCH HOVER COLOR - CSS
            }}
            InputProps={{
              // SEARCH ICON COLOR - CSS
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "#aaa" }} />
                </InputAdornment>
              ),
            }}
          />
        </Grid>

        <Grid item xs={12} sm={4} sx={{ display: "flex", justifyContent: "flex-end" }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: "bold" }}>
              {customFoodCount} {/* Usa el valor corregido */}
            </Typography>
            <Typography variant="body2" sx={{ color: "#aaa" }}>
              ADDED BY ME
            </Typography>
          </Box>
        </Grid>
      </Grid>

      {/* Foods list renderizes filteredFoods */}
      <List disablePadding>
        {filteredFoods.map((food) => (
          <div key={food.id}>
            <ListItem alignItems="flex-start" sx={{ py: 1.5 }}>
              <ListItemText
                primary={
                  <Typography variant="subtitle1" sx={{ color: "white", fontWeight: "medium" }}>
                    {food.name}
                  </Typography>
                }
                secondary={
                  <Typography variant="body2" sx={{ color: "#999" }}>
                    {`${categories[food.foodCategoryId] || "Custom"} • ${food.caloriesPerGram} Cal/g`}
                  </Typography>
                }
              />

              <ListItemSecondaryAction>
                <IconButton edge="end" aria-label="options" onClick={(e) => handleMenuClick(e, food)} sx={{ color: "#aaa" }}>
                  <Typography variant="h6">...</Typography>
                </IconButton>
              </ListItemSecondaryAction>
            </ListItem>
            <Divider component="li" sx={{ backgroundColor: "#444" }} />
          </div>
        ))}
      </List>

      {/* Menu and Bottom Button */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            backgroundColor: "#333",
            color: "white",
          },
        }}
      >
        <MenuItem onClick={handleEdit}>Edit Food</MenuItem>
        <MenuItem onClick={handleDeleteClick}>Delete Food</MenuItem>
      </Menu>

      <Box sx={{ position: "fixed", bottom: 0, left: 0, right: 0, p: 2, maxWidth: 600, margin: "0 auto" }}>
        <Button variant="contained" fullWidth size="large" sx={{ backgroundColor: "#67E67C", color: "black", "&:hover": { backgroundColor: "#429d51" } }} onClick={() => navigate("/")}>
          Done
        </Button>
      </Box>
    </Box>
  );
};

export default FoodsList;
