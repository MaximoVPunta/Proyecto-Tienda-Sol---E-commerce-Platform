import { UsuarioModel } from "../schemas/usuarioSchemas.js";
import mongoose from 'mongoose';

export class UsuariosRepository {
  constructor() {
    this.model = UsuarioModel;
  }

  agregarUsuario(usuario) {
    const nuevoUsuario = new this.model(usuario);
    return nuevoUsuario.save(); 
  }

  buscarUsuarioPorId(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }
    return this.model.findById(id).populate('metodosPago').exec(); 
  }

  buscarUsuarioPorNombreUsuario(nombreUsuario) {
    return this.model
      .findOne({ nombreUsuario: { $regex: new RegExp(`^${nombreUsuario}$`, "i") } })
      .exec();
  }

  buscarUsuarioPorEmail(email) {
    return this.model
      .findOne({ email: { $regex: new RegExp(`^${email}$`, "i") } })
      .exec();
  }

  /**
   * Buscar usuario por email INCLUYENDO password (para login)
   * @param {string} email - Email del usuario
   * @returns {Promise} Usuario con password
   */
  buscarUsuarioPorEmailConPassword(email) {
    return this.model
      .findOne({ email: { $regex: new RegExp(`^${email}$`, "i") } })
      .select('+password') // Incluir password explícitamente
      .exec();
  }

  /**
   * Buscar usuario por ID INCLUYENDO password
   * @param {string} id - ID del usuario
   * @returns {Promise} Usuario con password
   */
  buscarUsuarioPorIdConPassword(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }
    return this.model.findById(id).select('+password').exec();
  }

  /**
   * Actualizar solo el password de un usuario
   * @param {string} id - ID del usuario
   * @param {string} passwordHash - Password hasheado
   * @returns {Promise} Usuario actualizado
   */
  actualizarPassword(id, passwordHash) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }
    return this.model.findByIdAndUpdate(
      id, 
      { password: passwordHash }, 
      { new: true }
    ).exec();
  }

  eliminar(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }
    return this.model.findByIdAndDelete(id).exec();
  }

  construirFiltro(filtros = {}) {
    const { nombre, tipo } = filtros;
    const query = {};

    if (nombre) {
      query.nombre = { $regex: nombre, $options: "i" };
    }

    if (tipo) query.tipo = tipo;
    return query;
  }

  buscarTodos(filtros = {}) {
    const query = this.construirFiltro(filtros);
    return this.model.find(query).exec();
  }

  findByPage(page, limit, filtros = {}, orden = null) {
    const offset = (page - 1) * limit;
    const query = this.construirFiltro(filtros);
    const sort = {};

    if (orden === "nombre") sort.nombre = 1;
    else if (orden === "fecha") sort.fechaAlta = -1;

    return this.model
      .find(query)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  contarTodos(filtros = {}) {
    const query = this.construirFiltro(filtros);
    return this.model.countDocuments(query).exec();
  }
}

export default new UsuariosRepository();
