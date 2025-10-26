import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Typography,
  Box,
  Chip,
  Fab,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';
import { getFoodLogsByDate, deleteFoodLog } from '../api';

export default function DayDetailModal({ open, onClose, selectedDate, onDataChange }) {
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadDayEntries = useCallback(async () => {
    if (!selectedDate) return;

    setLoading(true);
    setError(null);
    try {
      const dateStr = dayjs(selectedDate).format('YYYY-MM-DD');
      const data = await getFoodLogsByDate(dateStr);
      setEntries(data.entries || []);
    } catch (err) {
      console.error('Error loading day entries:', err);
      setError('Error al cargar los registros del día');
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    if (open && selectedDate) {
      loadDayEntries();
    }
  }, [open, selectedDate, loadDayEntries]);

  const handleEdit = (entry) => {
    // Navegar a la página de edición con el ID del registro
    navigate(`/food-consumption/${entry.id}`);
    onClose(); // Cerrar el modal
  };

  const handleDelete = async (entryId) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este registro?')) return;

    try {
      await deleteFoodLog(entryId);
      await loadDayEntries();
      onDataChange && onDataChange(); // Notificar cambio para actualizar gráfico
    } catch (err) {
      console.error('Error deleting entry:', err);
      setError('Error al eliminar el registro');
    }
  };

  const totalCalories = entries.reduce((sum, entry) => sum + (entry.totalCalories || 0), 0);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            {selectedDate ? dayjs(selectedDate).format('dddd, MMMM D, YYYY') : 'Detalles del día'}
          </Typography>
          <Typography variant="h6" color="primary">
            {totalCalories.toFixed(0)} cal
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box display="flex" justifyContent="center" p={4}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {entries.length === 0 ? (
              <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                No hay registros para este día
              </Typography>
            ) : (
              <List>
                {entries.map((entry) => (
                  <ListItem key={entry.id} divider>
                    <ListItemText
                      primary={
                        <Box>
                          <Typography variant="subtitle2">
                            {entry.food?.name || 'Alimento desconocido'}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {entry.grams}g • {entry.totalCalories?.toFixed(0)} cal
                          </Typography>
                          {entry.notes && (
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                              {entry.notes}
                            </Typography>
                          )}
                        </Box>
                      }
                      secondary={
                        entry.tags?.length > 0 && (
                          <Box sx={{ mt: 1 }}>
                            {entry.tags.map((tag, index) => (
                              <Chip
                                key={index}
                                label={tag.name}
                                size="small"
                                sx={{ mr: 0.5, mb: 0.5 }}
                              />
                            ))}
                          </Box>
                        )
                      }
                    />
                    <ListItemSecondaryAction>
                      <IconButton onClick={() => handleEdit(entry)} size="small">
                        <EditIcon />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(entry.id)} size="small" color="error">
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            )}

          </>
        )}
      </DialogContent>

      <DialogActions>
        <Fab
          color="primary"
          size="small"
          onClick={() => {
            navigate('/food-consumption/new');
            onClose();
          }}
          sx={{ position: 'absolute', bottom: 16, right: 16 }}
        >
          <AddIcon />
        </Fab>
        <Button onClick={onClose} startIcon={<CloseIcon />}>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
