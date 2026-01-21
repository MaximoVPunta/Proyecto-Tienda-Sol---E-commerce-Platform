import authService from '../services/authService.js';

class AuthController {
  /**
   * POST /auth/registro - Registrar nuevo usuario
   */
  registrar(req, res, next) {
    authService.registrar(req.body)
      .then(resultado => res.status(201).json(resultado))
      .catch(next);
  }

  /**
   * POST /auth/login - Login de usuario
   */
  login(req, res, next) {
    authService.login(req.body)
      .then(resultado => res.status(200).json(resultado))
      .catch(next);
  }

  /**
   * POST /auth/cambiar-password - Cambiar contraseña (requiere autenticación)
   */
  cambiarPassword(req, res, next) {
    const { passwordActual, passwordNueva } = req.body;
    const usuarioId = req.usuario.id; // Del middleware de autenticación

    authService.cambiarPassword(usuarioId, passwordActual, passwordNueva)
      .then(resultado => res.status(200).json(resultado))
      .catch(next);
  }

  /**
   * GET /auth/perfil - Obtener perfil del usuario autenticado
   */
  obtenerPerfil(req, res, next) {
    // Obtener el ID del usuario del token decodificado
    const usuarioId = req.usuario.id;
    
    // Buscar el usuario en la base de datos para obtener datos actualizados
    authService.obtenerPerfilActualizado(usuarioId)
      .then(usuario => {
        res.status(200).json({
          usuario: usuario
        });
      })
      .catch(next);
  }

  /**
   * POST /auth/refresh - Refrescar token JWT
   */
  refreshToken(req, res, next) {
    const nuevoToken = authService.generarToken({
      _id: req.usuario.id,
      email: req.usuario.email,
      tipo: req.usuario.tipo,
      nombre: req.usuario.nombre
    });

    res.status(200).json({
      token: nuevoToken,
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
      usuario: req.usuario
    });
  }
}

export default new AuthController();
