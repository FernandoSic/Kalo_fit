import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../api'; // Importamos todas las funciones de nuestra api/index.js

export default function NotificationsConfig() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Función para cargar los recordatorios
  const fetchReminders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getReminders();
      setReminders(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch reminders');
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar datos al montar el componente
  useEffect(() => {
    fetchReminders();
  }, [fetchReminders]);

  // Función para eliminar un recordatorio
  const handleDelete = async (id) => {
    // Solo lógica funcional, sin UI de confirmación (como se pidió)
    // if (!window.confirm("Are you sure?")) return; 
    try {
      await api.deleteReminder(id);
      // Actualizar el estado local para reflejar la eliminación
      setReminders(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      alert("Failed to delete reminder: " + err.message);
    }
  };

  if (loading) return <div>Loading reminders...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Config Notification</h1>
      <button onClick={() => navigate('/notifications/new')}>
        +
      </button>

      {/* Aquí iría la lógica de UI para listar (ej: <List>) */}
      <ul>
        {reminders.length === 0 && <p>No reminders set.</p>}
        {reminders.map(reminder => (
          <li key={reminder.id}>
            <span>{reminder.name}</span>
            <span>{reminder.time}</span>
            <button onClick={() => navigate(`/notifications/${reminder.id}`)}>
              Edit
            </button>
            <button onClick={() => handleDelete(reminder.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}