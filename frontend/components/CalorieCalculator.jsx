// src/components/CalorieCalculator.jsx
import React, { useState, useEffect } from 'react';
import { Select, MenuItem, TextField, Typography, Box, FormControl, InputLabel, CircularProgress } from '@mui/material';

function CalorieCalculator() {
  // --- ESTADOS ---
  const [alimentos, setAlimentos] = useState([]);
  const [selectedAlimento, setSelectedAlimento] = useState('');
  
  const [gramos, setGramos] = useState(100); 
  const [totalCalorias, setTotalCalorias] = useState(0);
  const [loading, setLoading] = useState(true);

  // --- EFECTO PARA CARGAR DATOS ---
  useEffect(() => {
    fetch('http://localhost:3001/api/alimentos') // Revisa que el puerto sea el de tu backend
      .then(res => res.json())
      .then(data => {
        setAlimentos(data);
        setLoading(false);
      })
      .catch(error => {
        console.error("Error al cargar datos:", error);
        setLoading(false);
      });
  }, []);

  // --- EFECTO PARA CALCULAR CALORÍAS (AHORA MÁS SIMPLE) ---
  useEffect(() => {
    if (selectedAlimento && gramos > 0) {
      const alimentoActual = alimentos.find(a => a.id === selectedAlimento);
      
      
      const calorias = gramos * alimentoActual.calorias_por_gramo;
      setTotalCalorias(calorias);
    } else {
      setTotalCalorias(0);
    }
  }, [selectedAlimento, gramos, alimentos]);

  // --- MANEJADORES DE EVENTOS ---
  const handleAlimentoChange = (event) => {
    setSelectedAlimento(event.target.value);
  };

  const handleGramosChange = (event) => {
    setGramos(event.target.value < 0 ? 0 : event.target.value);
  };
  
  // --- RENDERIZADO ---
  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ p: 3, maxWidth: 500, margin: 'auto', mt: 4, boxShadow: 3, borderRadius: 2 }}>
      <Typography variant="h4" gutterBottom>
        Calculadora de Calorías
      </Typography>
      
      {/* Selector de Alimento */}
      <FormControl fullWidth margin="normal">
        <InputLabel>Alimento</InputLabel>
        <Select value={selectedAlimento} label="Alimento" onChange={handleAlimentoChange}>
          {alimentos.map(alimento => (
            <MenuItem key={alimento.id} value={alimento.id}>
              {alimento.nombre}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      

      {/*  El campo de texto ahora es para Gramos */}
      <TextField
        label="Gramos"
        type="number"
        value={gramos}
        onChange={handleGramosChange}
        fullWidth
        margin="normal"
        disabled={!selectedAlimento} // Se activa al seleccionar un alimento
        inputProps={{ min: 0, step: "1" }}
      />
      
      {/* Resultado */}
      <Typography variant="h5" component="p" sx={{ mt: 3, textAlign: 'center' }}>
        Calorías por gramos: <strong>{totalCalorias.toFixed(2)} kcal</strong>
      </Typography>
    </Box>
  );
}

export default CalorieCalculator;