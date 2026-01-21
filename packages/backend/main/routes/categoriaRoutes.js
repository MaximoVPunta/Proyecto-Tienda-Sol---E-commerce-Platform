import express from 'express';
import CategoriaController from '../controllers/categoriaController.js';
import { autenticar, autorizarRoles, autenticarOpcional } from '../middelware/autenticacion.js';

const router = express.Router();

// Rutas públicas - cualquiera puede ver las categorías
router.get('/', autenticarOpcional, (req, res, next) => 
  CategoriaController.listarTodas(req, res, next)
);

router.get('/:id', autenticarOpcional, (req, res, next) => 
  CategoriaController.obtenerPorId(req, res, next)
);

// Rutas protegidas - solo vendedores pueden crear categorías
router.post('/', autenticar, autorizarRoles('VENDEDOR', 'ADMIN'), (req, res, next) => 
  CategoriaController.crear(req, res, next)
);

// Solo admins pueden eliminar categorías
router.delete('/:id', autenticar, autorizarRoles('ADMIN'), (req, res, next) => 
  CategoriaController.eliminar(req, res, next)
);

export default router;
