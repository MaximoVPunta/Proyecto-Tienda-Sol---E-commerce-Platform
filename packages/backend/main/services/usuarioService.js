import usuariosRepository from '../repository/usuarioRepository.js';
import { ValidationError, NotFoundError, BusinessError } from '../errors/ApiError.js';

class UsuarioService {
  constructor(repository) {
    this.repository = repository;
  }

  crear(usuarioInput) {
    if (!usuarioInput.nombre || !usuarioInput.tipo)
      return Promise.reject(new ValidationError('Datos de usuario incompletos'));

    return this.repository.agregarUsuario(usuarioInput)
    .then(usuario => usuario);
  }

  listar(page, limit, filtros = {}, orden = null) {
    const numeroPagina = Math.max(Number(page), 1);
    const elementosXPagina = Math.min(Math.max(Number(limit), 1), 100);

    return Promise.all([
      this.repository.findByPage(numeroPagina, elementosXPagina, filtros, orden),
      this.repository.contarTodos(filtros)
    ]).then(([data, total]) => {
      const totalPaginas = Math.ceil(total / elementosXPagina);
      return { pagina: numeroPagina, porPagina: elementosXPagina, total, totalPaginas, data };
    });
  }

  obtenerPorId(id) {
    return this.repository.buscarUsuarioPorId(id).then(usuario => {
      if (!usuario) throw new NotFoundError('Usuario no encontrado');
      return usuario;
    });
  }

  eliminar(id) {
    return this.repository.eliminar(id).then(eliminado => {
      if (!eliminado) throw new NotFoundError('Usuario no encontrado');
      return eliminado;
    });
  }

  agregarRol(usuarioId, nuevoRol) {
    return this.repository.buscarUsuarioPorId(usuarioId).then(usuario => {
      if (!usuario) throw new NotFoundError('Usuario no encontrado');
      
      if (usuario.roles && usuario.roles.includes(nuevoRol)) {
        throw new BusinessError(`El usuario ya tiene el rol ${nuevoRol}`);
      }

      usuario.agregarRol(nuevoRol);
      
      
      if (!usuario.rolActivo) {
        usuario.rolActivo = nuevoRol;
      }
      usuario.tipo = usuario.rolActivo;

      return usuario.save();
    });
  }

  removerRol(usuarioId, rolARemover) {
    return this.repository.buscarUsuarioPorId(usuarioId).then(usuario => {
      if (!usuario) throw new NotFoundError('Usuario no encontrado');
      
      if (!usuario.roles || !usuario.roles.includes(rolARemover)) {
        throw new BusinessError(`El usuario no tiene el rol ${rolARemover}`);
      }

      if (usuario.roles.length === 1) {
        throw new BusinessError('No se puede remover el último rol del usuario');
      }

      usuario.removerRol(rolARemover);
      
      if (usuario.rolActivo === rolARemover) {
        usuario.rolActivo = usuario.roles[0];
        usuario.tipo = usuario.rolActivo;
      }

      return usuario.save();
    });
  }

  cambiarRolActivo(usuarioId, nuevoRolActivo) {
    return this.repository.buscarUsuarioPorId(usuarioId).then(usuario => {
      if (!usuario) throw new NotFoundError('Usuario no encontrado');
      
      if (!usuario.roles || !usuario.roles.includes(nuevoRolActivo)) {
        throw new BusinessError(`El usuario no tiene el rol ${nuevoRolActivo}. Primero debe agregarlo.`);
      }

      usuario.cambiarRolActivo(nuevoRolActivo);
      usuario.tipo = nuevoRolActivo; // Mantener compatibilidad

      return usuario.save();
    });
  }
}

export default new UsuarioService(usuariosRepository);
export { UsuarioService };
