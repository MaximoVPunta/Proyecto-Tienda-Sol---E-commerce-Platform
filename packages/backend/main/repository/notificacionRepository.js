import {NotificacionModel} from "../schemas/notificacionSchema.js";
import mongoose from 'mongoose';

export class NotificacionesRepository {
  constructor() {
    this.model = NotificacionModel;
  }

  agregarNotificacion(notificacion) {
    const nuevaNotificacion = new this.model({
      ...notificacion,
      leida: false,
    });
    return nuevaNotificacion.save();
  }

  marcarComoLeida(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }
    return this.model.findByIdAndUpdate(
      id, 
      { 
        leida: true, 
        fechaLeida: new Date() 
      }, 
      { new: true }
    ).populate('usuarioDestino').exec();
  }

  buscarPorId(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }
    return this.model.findById(id).populate('usuarioDestino').exec();
  }

  eliminar(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }
    return this.model.findByIdAndDelete(id).exec();
  }

  buscarTodos(usuarioId, leidas = false) {
    if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
      return Promise.resolve([]);
    }
    return this.model.find({ usuarioDestino: usuarioId, leida: leidas })
      .populate('usuarioDestino')
      .exec();
  }

  findAllByUsuario(usuarioId, page, limit) {
    if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
      return Promise.resolve([]);
    }
    
    const offset = (page - 1) * limit;
    return this.model
      .find({ usuarioDestino: usuarioId })
      .sort({ fechaAlta: -1 })
      .skip(offset)
      .limit(limit)
      .populate('usuarioDestino')
      .exec();
  }

  contarTodasPorUsuario(usuarioId) {
    if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
      return Promise.resolve(0);
    }
    return this.model
      .countDocuments({ usuarioDestino: usuarioId })
      .exec();
  }

  findByPage(usuarioId, page, limit, leidas = false) {
    if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
      return Promise.resolve([]);
    }
    
    const offset = (page - 1) * limit;
    return this.model
      .find({ usuarioDestino: usuarioId, leida: leidas })
      .sort({ fechaAlta: -1 })
      .skip(offset)
      .limit(limit)
      .populate('usuarioDestino')
      .exec();
  }

  contarPorUsuario(usuarioId, leidas = false) {
    if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
      return Promise.resolve(0);
    }
    return this.model
      .countDocuments({ usuarioDestino: usuarioId, leida: leidas })
      .exec();
  }

  eliminarPorUsuario(usuarioId) {
    if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
      return Promise.resolve(null);
    }
    return this.model.deleteMany({ usuarioDestino: usuarioId }).exec();
  }
}

export default new NotificacionesRepository();
