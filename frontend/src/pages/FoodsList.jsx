import { useEffect, useState } from "react";
import { Box, Typography, Table, TableBody, TableCell, TableHead, TableRow, Button } from "@mui/material";

const FoodsList = () => {
  const [foods, setFoods] = useState([]);
  const userId = 1; // hardcoded user ID for demo purposes

  const fetchFoods = async () => {
    try {
      const res = await fetch("http://localhost:5000/foods");
      const data = await res.json();
      setFoods(data);
    } catch (error) {
      console.error("Error fetching foods", error);
    }
  };

  useEffect(() => {
    fetchFoods();
  }, []);

  const handleDelete = async (id, createdBy) => {
    if (userId !== createdBy) {
      alert("You can only delete foods you created");
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/foods/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        alert("Food deleted");
        fetchFoods(); // refresh list
      } else {
        alert("Error deleting food");
      }
    } catch (error) {
      console.error(error);
      alert("Server error");
    }
  };

  return (
    <Box sx={{ maxWidth: 600, margin: "0 auto", padding: 2 }}>
      <Typography variant="h5" gutterBottom>
        Foods List
      </Typography>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Calories/g</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {foods.map((food) => (
            <TableRow key={food.id}>
              <TableCell>{food.name}</TableCell>
              <TableCell>{food.caloriesPerGram}</TableCell>
              <TableCell>{food.foodCategoryId}</TableCell>
              <TableCell>
                <Button size="small" variant="outlined" sx={{ mr: 1 }} href={`/log/edit-food/${food.id}`}>
                  Edit
                </Button>
                <Button size="small" variant="outlined" color="error" onClick={() => handleDelete(food.id, food.createdBy)}>
                  Delete
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
};

export default FoodsList;
