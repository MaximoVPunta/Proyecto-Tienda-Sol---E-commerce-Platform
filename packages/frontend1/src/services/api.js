// frontend1/src/services/api.js
import axios from 'axios';
const USE_MOCK = false;

// Apunta a tu backend
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('lastActivity', Date.now().toString());
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);


apiClient.interceptors.response.use(
  (response) => {
    if (typeof window !== 'undefined' && localStorage.getItem('token')) {
      localStorage.setItem('lastActivity', Date.now().toString());
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      const isVerificationRequest = error.config?.url?.includes('/auth/perfil') || 
                                    error.config?.url?.includes('/auth/refresh');
      
      if (!isVerificationRequest) {

        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        localStorage.removeItem('lastActivity');
        
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// AUTENTICACIÓN

/**
 * Login de usuario
 * @param {Object} credentials - { email, password }
 * @returns {Promise<Object>} { usuario, token, expiresIn }
 */
export function login(credentials) {
  return apiClient.post('/auth/login', credentials)
    .then(response => {
      const { usuario, token, expiresIn } = response.data;
      
      // Guardar token y usuario en localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('usuario', JSON.stringify(usuario));
      localStorage.setItem('lastActivity', Date.now().toString());
      
      return response.data;
    })
    .catch(error => {
      console.error('Error al hacer login:', error);
      throw error;
    });
}

/**
 * Registrar un nuevo usuario
 * @param {Object} userData - { nombre, email, password, telefono, tipo }
 * @returns {Promise<Object>} { usuario, token, expiresIn }
 */
export function register(userData) {
  return apiClient.post('/auth/registro', userData)
    .then(response => {
      const { usuario, token, expiresIn } = response.data;
      
      // Guardar token y usuario en localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('usuario', JSON.stringify(usuario));
      localStorage.setItem('lastActivity', Date.now().toString());
      
      return response.data;
    })
    .catch(error => {
      console.error('Error al registrar usuario:', error);
      throw error;
    });
}

/**
 * Logout - Limpiar sesión
 */
export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  localStorage.removeItem('lastActivity');
  window.location.href = '/login';
}

/**
 * Obtener usuario autenticado desde localStorage
 * @returns {Object|null} Usuario o null si no está autenticado
 */
export function getUsuarioAutenticado() {
  // Verificar que estamos en el cliente (no en SSR)
  if (typeof window === 'undefined') return null;
  
  const usuarioStr = localStorage.getItem('usuario');
  return usuarioStr ? JSON.parse(usuarioStr) : null;
}

/**
 * Verificar si el usuario está autenticado
 * @returns {boolean}
 */
export function isAuthenticated() {
  // Verificar que estamos en el cliente (no en SSR)
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('token');
}

/**
 * Cambiar contraseña del usuario autenticado
 * @param {Object} passwords - { passwordActual, passwordNueva }
 */
export function cambiarPassword(passwords) {
  return apiClient.post('/auth/cambiar-password', passwords)
    .then(response => response.data)
    .catch(error => {
      console.error('Error al cambiar contraseña:', error);
      throw error;
    });
}

/**
 * Obtener perfil del usuario autenticado
 */
export function getPerfil() {
  return apiClient.get('/auth/perfil')
    .then(response => response.data)
    .catch(error => {
      console.error('Error al obtener perfil:', error);
      throw error;
    });
}

/**
 * Verificar si el token almacenado sigue siendo válido
 * Llama al endpoint /auth/perfil para validar el token con el backend
 * @returns {Promise<Object>} Usuario si el token es válido
 */
export function verificarToken() {
  // Verificar que estamos en el cliente
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No disponible en SSR'));
  }

  const token = localStorage.getItem('token');
  if (!token) {
    console.log('❌ No hay token en localStorage');
    return Promise.reject(new Error('No hay token'));
  }

  console.log('🔍 Verificando token...', token.substring(0, 20) + '...');

  return apiClient.get('/auth/perfil')
    .then(response => {
      console.log('✅ Respuesta del backend:', response.data);
      return response.data.usuario || response.data;
    })
    .catch(error => {
      // Token inválido o expirado
      console.error('❌ Error al verificar token:', {
        status: error.response?.status,
        mensaje: error.response?.data?.message,
        error: error.message
      });
      throw error;
    });
}

/**
 * Refrescar el token JWT antes de que expire
 * @returns {Promise<Object>} { token, expiresIn, usuario }
 */
export function refreshToken() {
  // Verificar que estamos en el cliente
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No disponible en SSR'));
  }

  const token = localStorage.getItem('token');
  if (!token) {
    return Promise.reject(new Error('No hay token'));
  }

  return apiClient.post('/auth/refresh')
    .then(response => {
      const { token: nuevoToken, usuario } = response.data;
      
      // Actualizar token en localStorage
      localStorage.setItem('token', nuevoToken);
      localStorage.setItem('usuario', JSON.stringify(usuario));
      localStorage.setItem('lastActivity', Date.now().toString());
      
      console.log('✅ Token refrescado exitosamente');
      return response.data;
    })
    .catch(error => {
      console.error('❌ Error al refrescar token:', error);
      // CAMBIO: No limpiar localStorage aquí tampoco
      throw error;
    });
}

// PRODUCTOS

/**
 * Obtener productos con filtros y paginación
 */
export function getProducts(params = {}) {
  return apiClient.get('/productos', { params })
    .then(response => response.data)
    .catch(error => {
      console.error('Error al obtener productos:', error);
      throw error;
    });
}

export function getProductById(id) {
  return apiClient.get(`/productos/${id}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al obtener producto ${id}:`, error);
      throw error;
    });
}


export function getProductsByVendedor(vendedorId) {
  console.log('📡 [API] GET /productos/vendedor/' + vendedorId);
  return apiClient.get(`/productos/vendedor/${vendedorId}`)
    .then(response => {
      console.log('✅ [API] Respuesta recibida:', response.data);
      return response.data;
    })
    .catch(error => {
      console.error(`❌ [API] Error al obtener productos del vendedor ${vendedorId}:`, error);
      throw error;
    });
}


export function createProduct(productoData) {
  return apiClient.post('/productos', productoData)
    .then(response => response.data)
    .catch(error => {
      console.error('Error al crear producto:', error);
      throw error;
    });
}

export function updateProduct(id, productoData) {
  return apiClient.put(`/productos/${id}`, productoData)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al actualizar producto ${id}:`, error);
      throw error;
    });
}


export function deleteProduct(id) {
  return apiClient.delete(`/productos/${id}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al eliminar producto ${id}:`, error);
      throw error;
    });
}

// USUARIOS

export function getUserById(id) {
  return apiClient.get(`/usuarios/${id}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al obtener usuario ${id}:`, error);
      throw error;
    });
}

/**
 * Agregar un nuevo rol al usuario (COMPRADOR → VENDEDOR o viceversa)
 * @param {string} usuarioId - ID del usuario
 * @param {string} rol - Nuevo rol a agregar ('VENDEDOR' o 'COMPRADOR')
 * @returns {Promise<Object>} Usuario actualizado con el nuevo rol
 */
export function agregarRolAPI(usuarioId, rol) {
  return apiClient.patch(`/usuarios/${usuarioId}/agregar-rol`, { rol })
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al agregar rol ${rol} al usuario ${usuarioId}:`, error);
      throw error;
    });
}

/**
 * Cambiar el rol activo del usuario
 * @param {string} usuarioId - ID del usuario
 * @param {string} rolActivo - Rol a activar
 * @returns {Promise<Object>} Usuario actualizado con el nuevo rol activo
 */
export function cambiarRolActivoAPI(usuarioId, rolActivo) {
  return apiClient.patch(`/usuarios/${usuarioId}/cambiar-rol-activo`, { rolActivo })
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al cambiar rol activo a ${rolActivo} del usuario ${usuarioId}:`, error);
      throw error;
    });
}

// PEDIDOS

export function createPedido(pedidoData) {
  return apiClient.post('/pedidos', pedidoData)
    .then(response => response.data)
    .catch(error => {
      console.error('Error al crear pedido:', error);
      throw error;
    });
}

export function getPedidosByUsuario(usuarioId) {
  return apiClient.get(`/usuarios/${usuarioId}/pedidos`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al obtener pedidos del usuario ${usuarioId}:`, error);
      throw error;
    });
}

export function getPedidoById(usuarioId, pedidoId) {
  return apiClient.get(`/usuarios/${usuarioId}/pedidos/${pedidoId}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al obtener pedido ${pedidoId}:`, error);
      throw error;
    });
}

export function getPedidosVendedor() {
  return apiClient.get('/pedidos/vendedor')
    .then(response => response.data)
    .catch(error => {
      console.error('Error al obtener pedidos del vendedor:', error);
      throw error;
    });
}

export function getPedidoByIdVendedor(pedidoId) {
  return apiClient.get(`/pedidos/${pedidoId}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al obtener pedido ${pedidoId}:`, error);
      throw error;
    });
}

export function updatePedidoEstado(idPedido, data) {
  return apiClient.patch(`/pedidos/${idPedido}`, data)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al actualizar estado del pedido ${idPedido}:`, error);
      throw error;
    });
}

// NOTIFICACIONES

export function getNotificaciones(usuarioId) {
  return apiClient.get(`/usuarios/${usuarioId}/notificaciones`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al obtener notificaciones del usuario ${usuarioId}:`, error);
      throw error;
    });
}

export function marcarNotificacionLeida(notificacionId) {
  return apiClient.patch(`/notificaciones/${notificacionId}/leida`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al marcar notificación ${notificacionId} como leída:`, error);
      throw error;
    });
}

// MÉTODOS DE PAGO

export function getMetodosPago() {
  return apiClient.get('/metodos-pago')
    .then(response => response.data)
    .catch(error => {
      console.error('Error al obtener métodos de pago:', error);
      throw error;
    });
}

export function getMetodoPagoPredeterminado() {
  return apiClient.get('/metodos-pago/predeterminado')
    .then(response => response.data)
    .catch(error => {
      console.error('Error al obtener método de pago predeterminado:', error);
      throw error;
    });
}

export function createMetodoPago(metodoPagoData) {
  return apiClient.post('/metodos-pago', metodoPagoData)
    .then(response => response.data)
    .catch(error => {
      console.error('Error al crear método de pago:', error);
      throw error;
    });
}

export function deleteMetodoPago(metodoPagoId) {
  return apiClient.delete(`/metodos-pago/${metodoPagoId}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al eliminar método de pago ${metodoPagoId}:`, error);
      throw error;
    });
}

export function setMetodoPagoPredeterminado(metodoPagoId) {
  return apiClient.put(`/metodos-pago/${metodoPagoId}/predeterminado`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error al establecer método de pago predeterminado ${metodoPagoId}:`, error);
      throw error;
    });
}

// ============================================
// CATEGORÍAS
// ============================================

/**
 * Obtener todas las categorías
 */
export function getCategorias() {
  return apiClient.get('/categorias')
    .then(response => response.data)
    .catch(error => {
      console.error('Error al obtener categorías:', error);
      return []; // Retornar array vacío en caso de error
    });
}

/**
 * Crear una nueva categoría
 */
export function createCategoria(nombre, descripcion = '') {
  return apiClient.post('/categorias', { nombre, descripcion })
    .then(response => response.data)
    .catch(error => {
      console.error('Error al crear categoría:', error);
      throw error;
    });
}