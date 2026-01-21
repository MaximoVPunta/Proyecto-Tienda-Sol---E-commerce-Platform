import { CategoriaModel } from '../schemas/categoriaSchema.js';
import mongoose from 'mongoose';

export class CategoriaRepository {
  constructor() {
    this.model = CategoriaModel;
  }

  crear(categoria) {
    const nuevaCategoria = new this.model(categoria);
    return nuevaCategoria.save();
  }

  buscarPorNombre(nombre) {
    return this.model
      .findOne({ nombre: { $regex: new RegExp(`^${nombre}$`, 'i') } })
      .exec();
  }

  buscarTodas() {
    return this.model.find({}).sort({ nombre: 1 }).exec();
  }

  buscarPorId(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Promise.reject(new Error('ID de MongoDB inválido'));
    }
    return this.model.findById(id).exec();
  }

  eliminar(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Promise.reject(new Error('ID de MongoDB inválido'));
    }
    return this.model.findByIdAndDelete(id).exec();
  }
}

export default new CategoriaRepository();
