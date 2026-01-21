import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import usuariosRepository from '../repository/usuarioRepository.js';
import { ValidationError, UnauthorizedError, NotFoundError } from '../errors/ApiError.js';

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || 'tu_secreto_super_seguro_cambiar_en_produccion';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m'; // 10 minutos de expiración

class AuthService {
  constructor(repository) {
    this.repository = repository;
  }

  validarFuerzaPassword(password) {
    if (!password || password.length < 6) {
      throw new ValidationError('La contraseña debe tener al menos 6 caracteres');
    }

    const tieneMayuscula = /[A-Z]/.test(password);
    const tieneMinuscula = /[a-z]/.test(password);
    const tieneNumero = /[0-9]/.test(password);
    const tieneSimbolo = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

    if (!tieneMayuscula) {
      throw new ValidationError('La contraseña debe contener al menos una letra mayúscula');
    }
    if (!tieneMinuscula) {
      throw new ValidationError('La contraseña debe contener al menos una letra minúscula');
    }
    if (!tieneNumero) {
      throw new ValidationError('La contraseña debe contener al menos un número');
    }
    if (!tieneSimbolo) {
      throw new ValidationError('La contraseña debe contener al menos un símbolo (!@#$%^&*...)');
    }

    return true;
  }

  /**
   * Registrar un nuevo usuario con password hasheado
   * @param {Object} userData - Datos del usuario (nombre, email, password, telefono, tipo)
   * @returns {Promise<Object>} Usuario creado (sin password) y token JWT
   */
  registrar(userData) {
    const { nombre, email, password, telefono, tipo } = userData;

    // Validaciones básicas
    if (!nombre || !email || !password || !tipo) {
      return Promise.reject(new ValidationError('Datos incompletos: nombre, email, password y tipo son requeridos'));
    }

    // Validar fuerza de contraseña
    try {
      this.validarFuerzaPassword(password);
    } catch (error) {
      return Promise.reject(error);
    }

    if (!['COMPRADOR', 'VENDEDOR', 'ADMIN'].includes(tipo)) {
      return Promise.reject(new ValidationError('Tipo de usuario inválido. Debe ser: COMPRADOR, VENDEDOR o ADMIN'));
    }

    // Verificar si el email ya existe
    return this.repository.buscarUsuarioPorEmail(email)
      .then(usuarioExistente => {
        if (usuarioExistente) {
          throw new ValidationError('El email ya está registrado');
        }

        // Hashear la contraseña
        return bcrypt.hash(password, SALT_ROUNDS);
      })
      .then(passwordHash => {
        // Crear usuario con password hasheado
        return this.repository.agregarUsuario({
          nombre,
          email,
          password: passwordHash,
          telefono,
          tipo,
          roles: [tipo], 
          rolActivo: tipo, 
          fechaAlta: new Date()
        });
      })
      .then(nuevoUsuario => {
        // Generar token JWT
        const token = this.generarToken(nuevoUsuario);

        // Retornar usuario (sin password) y token
        return {
          usuario: {
            id: nuevoUsuario._id,
            nombre: nuevoUsuario.nombre,
            email: nuevoUsuario.email,
            telefono: nuevoUsuario.telefono,
            tipo: nuevoUsuario.tipo,
            roles: nuevoUsuario.roles || [nuevoUsuario.tipo],
            rolActivo: nuevoUsuario.rolActivo || nuevoUsuario.tipo,
            fechaAlta: nuevoUsuario.fechaAlta
          },
          token,
          expiresIn: JWT_EXPIRES_IN
        };
      });
  }

  /**
   * Login de usuario - Verificar credenciales y generar token
   * @param {Object} credentials - { email, password }
   * @returns {Promise<Object>} Usuario y token JWT
   */
  login(credentials) {
    const { email, password } = credentials;

    if (!email || !password) {
      return Promise.reject(new ValidationError('Email y contraseña son requeridos'));
    }

    // Buscar usuario por email (incluyendo password)
    return this.repository.buscarUsuarioPorEmailConPassword(email)
      .then(usuario => {
        if (!usuario) {
          throw new UnauthorizedError('Credenciales inválidas');
        }

        // Verificar contraseña
        return bcrypt.compare(password, usuario.password)
          .then(passwordValido => {
            if (!passwordValido) {
              throw new UnauthorizedError('Credenciales inválidas');
            }
            return usuario;
          });
      })
      .then(usuario => {
        // Generar token JWT con expiración de 10 minutos
        const token = this.generarToken(usuario);

        // Retornar usuario (sin password) y token
        return {
          usuario: {
            id: usuario._id,
            nombre: usuario.nombre,
            email: usuario.email,
            telefono: usuario.telefono,
            tipo: usuario.tipo,
            roles: usuario.roles || [usuario.tipo],
            rolActivo: usuario.rolActivo || usuario.tipo,
            fechaAlta: usuario.fechaAlta
          },
          token,
          expiresIn: JWT_EXPIRES_IN
        };
      });
  }

  /**
   * Generar token JWT para un usuario
   * @param {Object} usuario - Usuario de MongoDB o plain object
   * @returns {string} Token JWT
   */
  generarToken(usuario) {
    const payload = {
      id: usuario._id ? usuario._id.toString() : usuario.id,
      email: usuario.email,
      tipo: usuario.tipo || usuario.rolActivo, // Compatibilidad
      roles: usuario.roles || [usuario.tipo], // Array de roles
      rolActivo: usuario.rolActivo || usuario.tipo, // Rol actual
      nombre: usuario.nombre
    };

    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  }

  /**
   * Verificar token JWT
   * @param {string} token - Token a verificar
   * @returns {Object} Payload decodificado
   */
  verificarToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      throw new UnauthorizedError('Token inválido o expirado');
    }
  }

  /**
   * Cambiar contraseña de un usuario
   * @param {string} usuarioId - ID del usuario
   * @param {string} passwordActual - Contraseña actual
   * @param {string} passwordNueva - Nueva contraseña
   */
  cambiarPassword(usuarioId, passwordActual, passwordNueva) {
    if (!passwordActual || !passwordNueva) {
      return Promise.reject(new ValidationError('Contraseña actual y nueva son requeridas'));
    }

    // Validar fuerza de nueva contraseña
    try {
      this.validarFuerzaPassword(passwordNueva);
    } catch (error) {
      return Promise.reject(error);
    }

    // Buscar usuario con password
    return this.repository.buscarUsuarioPorIdConPassword(usuarioId)
      .then(usuario => {
        if (!usuario) {
          throw new ValidationError('Usuario no encontrado');
        }

        // Verificar contraseña actual
        return bcrypt.compare(passwordActual, usuario.password)
          .then(passwordValido => {
            if (!passwordValido) {
              throw new UnauthorizedError('Contraseña actual incorrecta');
            }
            return usuario;
          });
      })
      .then(usuario => {
        // Hashear nueva contraseña
        return bcrypt.hash(passwordNueva, SALT_ROUNDS)
          .then(passwordHash => {
            // Actualizar password
            return this.repository.actualizarPassword(usuarioId, passwordHash);
          });
      })
      .then(() => {
        return { mensaje: 'Contraseña actualizada exitosamente' };
      });
  }

  /**
   * Obtener perfil actualizado del usuario desde la base de datos
   * @param {string} usuarioId - ID del usuario
   * @returns {Promise<Object>} Usuario con datos frescos de la BD
   */
  obtenerPerfilActualizado(usuarioId) {
    return this.repository.buscarUsuarioPorId(usuarioId)
      .then(usuario => {
        if (!usuario) {
          throw new NotFoundError('Usuario no encontrado');
        }
        return usuario;
      });
  }
}

export default new AuthService(usuariosRepository);
export { AuthService };
