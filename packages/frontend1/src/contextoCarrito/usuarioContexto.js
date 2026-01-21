import { createContext, useState, useEffect, useCallback } from 'react';
import { login as loginAPI, register as registerAPI, verificarToken, refreshToken as refreshTokenAPI, agregarRolAPI, cambiarRolActivoAPI } from '../services/api';

export const UserContext = createContext();

const INACTIVITY_TIMEOUT = 15 * 60 * 1000; // 15 minutos en milisegundos
const TOKEN_REFRESH_INTERVAL = 10 * 60 * 1000; // Refrescar cada 10 minutos

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Función para verificar inactividad
  const checkInactivity = useCallback(() => {
    if (typeof window === 'undefined') return;
    
    const lastActivity = localStorage.getItem('lastActivity');
    const token = localStorage.getItem('token');
    
    if (!lastActivity || !token) return;
    
    const timeSinceLastActivity = Date.now() - parseInt(lastActivity);
    
    if (timeSinceLastActivity > INACTIVITY_TIMEOUT) {
      console.log('⏰ Sesión expirada por inactividad');
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      localStorage.removeItem('lastActivity');
      
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
  }, []);

  // Función para refrescar el token automáticamente
  const autoRefreshToken = useCallback(() => {
    if (typeof window === 'undefined') return;
    
    const token = localStorage.getItem('token');
    if (!token) return;
    
    console.log('🔄 Refrescando token automáticamente...');
    refreshTokenAPI()
      .then(data => {
        console.log('✅ Token refrescado automáticamente');
        if (data.usuario) {
          const usuario = data.usuario;
          if (usuario.id && !usuario._id) {
            usuario._id = usuario.id;
          }
          setUser(usuario);
        }
      })
      .catch(error => {
        console.error('❌ Error al refrescar token:', error);
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        localStorage.removeItem('lastActivity');
      });
  }, []);


  useEffect(() => {
    // Solo ejecutar en el cliente (no en SSR)
    if (typeof window === 'undefined') {
      setLoading(false);
      return;
    }
    
    const token = localStorage.getItem('token');
    
    if (!token) {
      console.log('ℹ️ No hay token, usuario no autenticado');
      setLoading(false);
      return;
    }

    console.log('🔐 Token encontrado, verificando con backend...');

    const lastActivity = localStorage.getItem('lastActivity');
    if (!lastActivity) {
      localStorage.setItem('lastActivity', Date.now().toString());
    }

    // Verificar si hay inactividad SOLO si existe lastActivity
    if (lastActivity) {
      const timeSinceLastActivity = Date.now() - parseInt(lastActivity);
      
      if (timeSinceLastActivity > INACTIVITY_TIMEOUT) {
        console.log('⏰ Sesión expirada por inactividad (15 minutos)');
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        localStorage.removeItem('lastActivity');
        setLoading(false);
        return;
      }
    }

    // Validar el token con el backend
    verificarToken()
      .then(userData => {
        console.log('✅ Token válido, sesión restaurada:', userData);
        
        if (userData.id && !userData._id) {
          userData._id = userData.id;
        }
        
        localStorage.setItem('lastActivity', Date.now().toString());
        
        setUser(userData);
        setIsAuthenticated(true);
      })
      .catch(error => {
        console.log('❌ Token inválido o expirado, limpiando sesión');
        // Token expirado o inválido, limpiar todo
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        localStorage.removeItem('lastActivity');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !isAuthenticated) return;

    console.log('👀 Iniciando monitores de sesión...');

    // Verificar inactividad cada minuto
    const inactivityInterval = setInterval(checkInactivity, 60 * 1000);

    // Refrescar token cada 10 minutos (antes de que expire a los 15)
    const refreshInterval = setInterval(autoRefreshToken, TOKEN_REFRESH_INTERVAL);

    // Limpiar intervalos al desmontar
    return () => {
      console.log('🛑 Limpiando monitores de sesión');
      clearInterval(inactivityInterval);
      clearInterval(refreshInterval);
    };
  }, [isAuthenticated, checkInactivity, autoRefreshToken]);

  // Guardar usuario en localStorage cuando cambia
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    if (user) {
      localStorage.setItem('usuario', JSON.stringify(user));
    } else {
      localStorage.removeItem('usuario');
    }
  }, [user]);

  const login = (email, password) => {
    return loginAPI({ email, password })
      .then(data => {
        const usuario = data.usuario || data;
        
        if (usuario.id && !usuario._id) {
          usuario._id = usuario.id;
        }

        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        
        localStorage.setItem('lastActivity', Date.now().toString());
        
        setUser(usuario);
        setIsAuthenticated(true);
        
        console.log('✅ Login exitoso:', usuario);
        return { success: true, usuario };
      })
      .catch(error => {
        console.error('❌ Error en login:', error);
        return {
          success: false,
          error: error.response?.data?.message || 'Error al iniciar sesión'
        };
      });
  };

  const register = (userData) => {
    return registerAPI(userData)
      .then(data => {
        const usuario = data.usuario || data;
        
        if (usuario.id && !usuario._id) {
          usuario._id = usuario.id;
        }

        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        
        localStorage.setItem('lastActivity', Date.now().toString());
        
        setUser(usuario);
        setIsAuthenticated(true);
        
        console.log('✅ Registro exitoso:', usuario);
        return { success: true, usuario };
      })
      .catch(error => {
        console.error('❌ Error en registro:', error);
        return {
          success: false,
          error: error.response?.data?.message || 'Error al registrar usuario'
        };
      });
  };

  const logout = () => {
    console.log('👋 Cerrando sesión...');
    setUser(null);
    setIsAuthenticated(false);
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('usuario');
      localStorage.removeItem('token');
      localStorage.removeItem('lastActivity');
    }
  };

  const cambiarRol = (nuevoRol) => {
    if (!user) return Promise.reject({ success: false, error: 'Usuario no autenticado' });
    
    // Verificar si el usuario ya tiene el rol
    const roles = user.roles || [user.tipo];
    if (!roles.includes(nuevoRol)) {
      return Promise.reject({ success: false, error: `No tienes el rol ${nuevoRol}. Primero debes agregarlo.` });
    }

    return cambiarRolActivoAPI(user._id || user.id, nuevoRol)
      .then(usuarioActualizado => {
       
        if (usuarioActualizado.id && !usuarioActualizado._id) {
          usuarioActualizado._id = usuarioActualizado.id;
        }
        
        if (usuarioActualizado.token) {
          localStorage.setItem('token', usuarioActualizado.token);
          console.log('🔄 Token actualizado con rol activo:', nuevoRol);
          
          // Verificar el token nuevamente para obtener los datos completos del usuario
          return verificarToken()
            .then(userData => {
              if (userData.id && !userData._id) {
                userData._id = userData.id;
              }
              setUser(userData);
              console.log('✅ Rol activo cambiado a:', nuevoRol, '- Usuario actualizado:', userData);
              return { success: true, usuario: userData };
            })
            .catch(tokenError => {
              console.warn('⚠️ No se pudo verificar el token actualizado:', tokenError);
              setUser(usuarioActualizado);
              return { success: true, usuario: usuarioActualizado };
            });
        } else {
          setUser(usuarioActualizado);
          console.log('✅ Rol activo cambiado a:', nuevoRol);
          return { success: true, usuario: usuarioActualizado };
        }
      })
      .catch(error => {
        console.error('❌ Error al cambiar rol:', error);
        return {
          success: false,
          error: error.response?.data?.message || error.response?.data?.error || 'Error al cambiar rol'
        };
      });
  };

  const agregarRol = (nuevoRol) => {
    if (!user) return Promise.reject({ success: false, error: 'Usuario no autenticado' });
 
    const roles = user.roles || [user.tipo];
    if (roles.includes(nuevoRol)) {
      return Promise.reject({ success: false, error: `Ya tienes el rol ${nuevoRol}` });
    }

    return agregarRolAPI(user._id || user.id, nuevoRol)
      .then(usuarioActualizado => {

        if (usuarioActualizado.id && !usuarioActualizado._id) {
          usuarioActualizado._id = usuarioActualizado.id;
        }
        
        if (usuarioActualizado.token) {
          localStorage.setItem('token', usuarioActualizado.token);
          console.log('🔄 Token actualizado con nuevo rol');
          
          return verificarToken()
            .then(userData => {
              if (userData.id && !userData._id) {
                userData._id = userData.id;
              }
              setUser(userData);
              console.log('✅ Rol agregado:', nuevoRol, '- Usuario actualizado:', userData);
              return { success: true, usuario: userData };
            })
            .catch(tokenError => {
              console.warn('⚠️ No se pudo verificar el token actualizado:', tokenError);
              setUser(usuarioActualizado);
              return { success: true, usuario: usuarioActualizado };
            });
        } else {
          setUser(usuarioActualizado);
          console.log('✅ Rol agregado:', nuevoRol);
          return { success: true, usuario: usuarioActualizado };
        }
      })
      .catch(error => {
        console.error('❌ Error al agregar rol:', error);
        return {
          success: false,
          error: error.response?.data?.message || error.response?.data?.error || 'Error al agregar rol'
        };
      });
  };

  const actualizarPerfil = (datos) => {
    if (user) {
      const updatedUser = { ...user, ...datos };
      setUser(updatedUser);
    }
  };

  const recargarPerfil = () => {
    if (typeof window === 'undefined' || !isAuthenticated) {
      return Promise.reject(new Error('Usuario no autenticado'));
    }

    console.log('🔄 Recargando perfil del usuario...');
    
    return verificarToken()
      .then(userData => {
        console.log('✅ Perfil recargado:', userData);
        
        // Normalizar: backend envía "id", pero el resto del frontend usa "_id"
        if (userData.id && !userData._id) {
          userData._id = userData.id;
        }
        
        // Actualizar lastActivity
        localStorage.setItem('lastActivity', Date.now().toString());
        
        setUser(userData);
        return userData;
      })
      .catch(error => {
        console.error('❌ Error al recargar perfil:', error);
        throw error;
      });
  };

  const guardarMetodoPago = (metodoPago) => {
    if (user) {
      const metodoConId = {
        ...metodoPago,
        id: Date.now(),
        fechaGuardado: new Date()
      };
      
      const updatedUser = {
        ...user,
        metodosPagoGuardados: [...(user.metodosPagoGuardados || []), metodoConId]
      };
      
      setUser(updatedUser);
      return metodoConId;
    }
  };

  const eliminarMetodoPago = (metodoPagoId) => {
    if (user) {
      const updatedUser = {
        ...user,
        metodosPagoGuardados: user.metodosPagoGuardados.filter(m => m.id !== metodoPagoId)
      };
      setUser(updatedUser);
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
        cambiarRol,
        agregarRol,
        actualizarPerfil,
        recargarPerfil,
        guardarMetodoPago,
        eliminarMetodoPago
      }}
    >
      {children}
    </UserContext.Provider>
  );
};