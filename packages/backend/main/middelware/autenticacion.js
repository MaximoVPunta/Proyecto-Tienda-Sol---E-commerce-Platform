import jwt from 'jsonwebtoken';
import { UnauthorizedError, ForbiddenError } from '../errors/ApiError.js';

const JWT_SECRET = process.env.JWT_SECRET || 'tu_secreto_super_seguro_cambiar_en_produccion';


export const autenticar = (req, res, next) => {
  try {
    // Obtener token del header Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      throw new UnauthorizedError('Token de autenticación no proporcionado');
    }

    const token = authHeader.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : authHeader;

    if (!token) {
      throw new UnauthorizedError('Token de autenticación no proporcionado');
    }

    // Verificar y decodificar token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Agregar información del usuario al request
    req.usuario = {
      id: decoded.id,
      email: decoded.email,
      tipo: decoded.tipo, // Mantener por compatibilidad
      roles: decoded.roles || [decoded.tipo], // Array de roles
      rolActivo: decoded.rolActivo || decoded.tipo, // Rol activo
      nombre: decoded.nombre
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(new UnauthorizedError('Token inválido'));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new UnauthorizedError('Token expirado'));
    }
    next(error);
  }
};

/**
 * Middleware para verificar que el usuario tenga uno de los roles permitidos
 * @param {...string} rolesPermitidos - Roles que pueden acceder (COMPRADOR, VENDEDOR, ADMIN)
 */
export const autorizarRoles = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario) {
      return next(new UnauthorizedError('Usuario no autenticado'));
    }

    // Verificar si el usuario tiene al menos uno de los roles permitidos en su array de roles
    const roles = req.usuario.roles || [req.usuario.tipo]; // Backward compatibility
    const tieneRolPermitido = rolesPermitidos.some(rol => roles.includes(rol));

    if (!tieneRolPermitido) {
      return next(new ForbiddenError('No tienes permisos para acceder a este recurso'));
    }

    next();
  };
};

/**
 * Middleware para verificar que el usuario sea el propietario del recurso o admin
 * @param {string} paramName - Nombre del parámetro en req.params que contiene el ID del usuario
 */
export const autorizarPropietarioOAdmin = (paramName = 'id') => {
  return (req, res, next) => {
    if (!req.usuario) {
      return next(new UnauthorizedError('Usuario no autenticado'));
    }

    const recursoUsuarioId = req.params[paramName];
    const usuarioAutenticadoId = req.usuario.id;
    const roles = req.usuario.roles || [req.usuario.tipo];
    const esAdmin = roles.includes('ADMIN');

    if (recursoUsuarioId !== usuarioAutenticadoId && !esAdmin) {
      return next(new ForbiddenError('No tienes permisos para acceder a este recurso'));
    }

    next();
  };
};

/**
 * Middleware OPCIONAL de autenticación (no falla si no hay token, solo lo verifica si existe)
 */
export const autenticarOpcional = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return next(); // No hay token, continuar sin usuario
    }

    const token = authHeader.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : authHeader;

    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    
    req.usuario = {
      id: decoded.id,
      email: decoded.email,
      tipo: decoded.tipo,
      roles: decoded.roles || [decoded.tipo],
      rolActivo: decoded.rolActivo || decoded.tipo,
      nombre: decoded.nombre
    };

    next();
  } catch (error) {
    next();
  }
};

export default {
  autenticar,
  autorizarRoles,
  autorizarPropietarioOAdmin,
  autenticarOpcional
};
