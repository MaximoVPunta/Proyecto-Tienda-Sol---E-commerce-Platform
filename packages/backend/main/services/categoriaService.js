import categoriaRepository from '../repository/categoriaRepository.js';
import { ValidationError, BusinessError, NotFoundError } from '../errors/ApiError.js';

class CategoriaService {
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * Normalizar nombre de categoría: Primera letra mayúscula, resto minúsculas
   */
  normalizarNombre(nombre) {
    if (!nombre || typeof nombre !== 'string') {
      throw new ValidationError('Nombre de categoría inválido');
    }
    
    const nombreLimpio = nombre.trim();
    
    if (nombreLimpio.length === 0) {
      throw new ValidationError('El nombre de la categoría no puede estar vacío');
    }
    
    if (nombreLimpio.length < 2) {
      throw new ValidationError('El nombre de la categoría debe tener al menos 2 caracteres');
    }
    
    // Primera letra mayúscula, resto minúsculas
    return nombreLimpio.charAt(0).toUpperCase() + nombreLimpio.slice(1).toLowerCase();
  }

  /**
   * Crear una nueva categoría
   */
  crear(categoriaData) {
    const { nombre, descripcion } = categoriaData;

    // Normalizar nombre
    const nombreNormalizado = this.normalizarNombre(nombre);

    // Verificar si ya existe
    return this.repository.buscarPorNombre(nombreNormalizado)
      .then(categoriaExistente => {
        if (categoriaExistente) {
          throw new BusinessError(`La categoría "${nombreNormalizado}" ya existe`);
        }

        // Crear nueva categoría
        return this.repository.crear({
          nombre: nombreNormalizado,
          descripcion: descripcion || ''
        });
      });
  }

  /**
   * Crear múltiples categorías de una vez (usado al crear productos)
   * Retorna las categorías creadas + las que ya existían
   */
  crearMultiples(nombres) {
    if (!Array.isArray(nombres) || nombres.length === 0) {
      return Promise.resolve([]);
    }

    // Normalizar todos los nombres
    const nombresNormalizados = nombres.map(n => this.normalizarNombre(n));
    
    // Eliminar duplicados
    const nombresUnicos = [...new Set(nombresNormalizados)];

    // Verificar cuáles ya existen y crear las que no
    return Promise.all(
      nombresUnicos.map(nombre => 
        this.repository.buscarPorNombre(nombre)
          .then(categoriaExistente => {
            if (categoriaExistente) {
              return categoriaExistente; // Ya existe, retornarla
            } else {
              // No existe, crearla
              return this.repository.crear({ nombre, descripcion: '' });
            }
          })
      )
    );
  }

  /**
   * Listar todas las categorías
   */
  listarTodas() {
    return this.repository.buscarTodas();
  }

  /**
   * Obtener una categoría por ID
   */
  obtenerPorId(id) {
    return this.repository.buscarPorId(id)
      .then(categoria => {
        if (!categoria) {
          throw new NotFoundError('Categoría no encontrada');
        }
        return categoria;
      });
  }

  /**
   * Eliminar una categoría
   */
  eliminar(id) {
    return this.repository.buscarPorId(id)
      .then(categoria => {
        if (!categoria) {
          throw new NotFoundError('Categoría no encontrada');
        }
        return this.repository.eliminar(id);
      });
  }
}

export default new CategoriaService(categoriaRepository);
export { CategoriaService };
