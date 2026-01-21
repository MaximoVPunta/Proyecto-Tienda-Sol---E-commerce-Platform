// Mock de usuarios para desarrollo y testing

export const usuariosMock = [
  {
    "_id": "68fbbc50b195d82e1eff593a",
    "nombre": "Juan Pérez",
    "email": "juan.perez@gmail.com",
    "telefono": "+5491123456789",
    "tipo": "COMPRADOR",
    "fechaAlta": "2025-10-24T17:50:08.387Z",
    "createdAt": "2025-10-24T17:50:08.405Z",
    "updatedAt": "2025-10-24T17:50:08.405Z",
    "__v": 0,
    "id": "68fbbc50b195d82e1eff593a",
    // Password para testing (no usar en producción)
    "password": "comprador123"
  },
  {
    "_id": "68fbbc5cb195d82e1eff593c",
    "nombre": "María González",
    "email": "maria.gonzalez@outlook.com",
    "telefono": "+5491198765432",
    "tipo": "COMPRADOR",
    "fechaAlta": "2025-10-24T17:50:20.081Z",
    "createdAt": "2025-10-24T17:50:20.083Z",
    "updatedAt": "2025-10-24T17:50:20.083Z",
    "__v": 0,
    "id": "68fbbc5cb195d82e1eff593c",
    "password": "comprador123"
  },
  {
    "_id": "68fbbc65b195d82e1eff593e",
    "nombre": "TechStore Argentina",
    "email": "ventas@techstore.com.ar",
    "telefono": "+5491145678901",
    "tipo": "VENDEDOR",
    "fechaAlta": "2025-10-24T17:50:29.195Z",
    "createdAt": "2025-10-24T17:50:29.196Z",
    "updatedAt": "2025-10-24T17:50:29.196Z",
    "__v": 0,
    "id": "68fbbc65b195d82e1eff593e",
    "password": "vendedor123"
  },
  {
    "_id": "68fbbc76b195d82e1eff5942",
    "nombre": "Electronica Del Sur",
    "email": "contacto@electronicadelsur.com",
    "telefono": "+5491156789012",
    "tipo": "VENDEDOR",
    "fechaAlta": "2025-10-24T17:50:46.323Z",
    "createdAt": "2025-10-24T17:50:46.324Z",
    "updatedAt": "2025-10-24T17:50:46.324Z",
    "__v": 0,
    "id": "68fbbc76b195d82e1eff5942",
    "password": "vendedor123"
  },
  {
    "_id": "68fbbc7cb195d82e1eff5944",
    "nombre": "Librería Moderna",
    "email": "info@libreriamoderna.com",
    "telefono": "+5491167890123",
    "tipo": "VENDEDOR",
    "fechaAlta": "2025-10-24T17:50:52.776Z",
    "createdAt": "2025-10-24T17:50:52.777Z",
    "updatedAt": "2025-10-24T17:50:52.777Z",
    "__v": 0,
    "id": "68fbbc7cb195d82e1eff5944",
    "password": "vendedor123"
  }
];

/**
 * Encuentra un usuario por email y password
 * @param {string} email 
 * @param {string} password 
 * @returns {Object|null} Usuario encontrado o null
 */
export function autenticarUsuario(email, password) {
  const usuario = usuariosMock.find(
    u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  
  if (usuario) {
    // Retornar usuario sin el campo password
    const { password: _, ...usuarioSinPassword } = usuario;
    return usuarioSinPassword;
  }
  
  return null;
}

/**
 * Encuentra un usuario por ID
 * @param {string} id 
 * @returns {Object|null}
 */
export function obtenerUsuarioPorId(id) {
  const usuario = usuariosMock.find(u => u._id === id || u.id === id);
  
  if (usuario) {
    const { password: _, ...usuarioSinPassword } = usuario;
    return usuarioSinPassword;
  }
  
  return null;
}

/**
 * Obtiene todos los usuarios (para admin/testing)
 * @returns {Array}
 */
export function obtenerTodosUsuarios() {
  return usuariosMock.map(u => {
    const { password: _, ...usuarioSinPassword } = u;
    return usuarioSinPassword;
  });
}

/**
 * Credenciales de prueba para mostrar en la UI
 */
export const credencialesDePrueba = {
  compradores: [
    { email: "juan.perez@gmail.com", password: "comprador123", nombre: "Juan Pérez" },
    { email: "maria.gonzalez@outlook.com", password: "comprador123", nombre: "María González" }
  ],
  vendedores: [
    { email: "ventas@techstore.com.ar", password: "vendedor123", nombre: "TechStore Argentina" },
    { email: "contacto@electronicadelsur.com", password: "vendedor123", nombre: "Electronica Del Sur" },
    { email: "info@libreriamoderna.com", password: "vendedor123", nombre: "Librería Moderna" }
  ]
};
