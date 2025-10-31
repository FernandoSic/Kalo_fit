import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as api from '../api'; // Importamos la API

export default function ReminderForm() {
  const { id } = useParams(); // Obtiene el :id de la URL
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  // Estado del formulario
  const [name, setName] = useState('');
  const [time, setTime] = useState(''); // Formato HH:MM
  const [isEnabled, setIsEnabled] = useState(true);

  // Estado de la lógica
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Si estamos en modo edición, cargar los datos del recordatorio
  useEffect(() => {
    if (isEditMode) {
      setLoading(true);
      api.getReminderById(id)
        .then(data => {
          setName(data.name);
          setTime(data.time.substring(0, 5)); // Convertir '12:30:00' a '12:30'
          setIsEnabled(data.isEnabled);
        })
        .catch(err => setError(err.message || 'Failed to load reminder data'))
        .finally(() => setLoading(false));
    }
  }, [id, isEditMode]);

  // Lógica de validación
  const validateForm = () => {
    if (!name.trim()) {
      setError('Name is required');
      return false;
    }
    if (!time) {
      setError('Time is required');
      return false;
    }
    return true;
  };

  // Lógica de guardado
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError(null);

    const payload = { name, time, isEnabled };

    try {
      if (isEditMode) {
        // Lógica de Actualización
        await api.updateReminder(id, payload);
      } else {
        // Lógica de Creación
        await api.createReminder(payload);
      }
      navigate('/notifications'); // Regresar a la lista al guardar
    } catch (err) {
      setError(err.message || 'Failed to save reminder');
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode) return <div>Loading...</div>;

  return (
    <div>
      <h1>{isEditMode ? 'Edit Notification' : 'Add Notification'}</h1>
      
      {/* Aquí iría el componente de formulario */}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Almuerzo"
            disabled={loading}
          />
        </div>

        <div>
          <label>Time (HH:MM)</label>
          <input
            type="time" // Usamos type="time" para la selección de hora
            value={time}
            onChange={(e) => setTime(e.target.value)}
            disabled={loading}
          />
        </div>
        
        {/* Lógica para habilitar/deshabilitar */}
        {isEditMode && (
          <div>
            <label>
              <input
                type="checkbox"
                checked={isEnabled}
                onChange={(e) => setIsEnabled(e.target.checked)}
                disabled={loading}
              />
              Enabled
            </label>
          </div>
        )}

        {error && <div style={{ color: 'red' }}>Error: {error}</div>}

        <div>
          <button type="button" onClick={() => navigate('/notifications')} disabled={loading}>
            Cancel
          </button>
          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}