import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { getNotificaciones } from '../services/api';
import { UserContext } from './usuarioContexto';

export const NotificacionesContext = createContext();

export const NotificacionesProvider = ({ children }) => {
  const [notificaciones, setNotificaciones] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user, isAuthenticated } = useContext(UserContext);


  const cargarNotificaciones = useCallback(() => {
    if (!user) return;

    setIsLoading(true);
    setError(null);
    const userId = user._id || user.id;
    
    getNotificaciones(userId)
      .then(data => {
        setNotificaciones(Array.isArray(data) ? data : data.data || []);
      })
      .catch(err => {
        console.error('Error al cargar notificaciones:', err);
        setError(err.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [user]);

  // Cargar notificaciones cuando el usuario se autentica
  useEffect(() => {
    if (!isAuthenticated || !user) {
      return;
    }

    cargarNotificaciones();
  }, [isAuthenticated, user, cargarNotificaciones]);

  // Marcar notificación como leída
  const marcarComoLeida = (notificacionId) => {
    setNotificaciones(prevs =>
      prevs.map(n =>
        n._id === notificacionId || n.id === notificacionId
          ? { ...n, leida: true }
          : n
      )
    );
  };


  const marcarTodasComoLeidas = () => {
    setNotificaciones(prevs =>
      prevs.map(n => ({ ...n, leida: true }))
    );
  };

  const eliminarNotificacion = (notificacionId) => {
    setNotificaciones(prevs =>
      prevs.filter(n => n._id !== notificacionId && n.id !== notificacionId)
    );
  };

  // Contar notificaciones no leídas
  const contarNoLeidas = () => {
    return notificaciones.filter(n => !n.leida).length;
  };

  const agregarNotificacion = (nuevaNotificacion) => {
    setNotificaciones(prevs => [nuevaNotificacion, ...prevs]);
  };

  return (
    <NotificacionesContext.Provider
      value={{
        notificaciones,
        isLoading,
        error,
        cargarNotificaciones,
        marcarComoLeida,
        marcarTodasComoLeidas,
        eliminarNotificacion,
        contarNoLeidas,
        agregarNotificacion
      }}
    >
      {children}
    </NotificacionesContext.Provider>
  );
};
