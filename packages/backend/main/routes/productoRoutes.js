import express from "express";
import ProductoController from '../controllers/productoController.js';
import { autenticar, autorizarRoles, autenticarOpcional } from '../middelware/autenticacion.js';

const router = express.Router();

// Rutas públicas (no requieren autenticación)
router.get("/", autenticarOpcional, (req, res, next) => 
  ProductoController.listarPaginados(req, res, next)
);

router.get("/:id", autenticarOpcional, (req, res, next) => 
  ProductoController.obtenerProducto(req, res, next)
);

// Rutas protegidas - Solo vendedores pueden crear/editar/eliminar productos
router.post("/", autenticar, autorizarRoles('VENDEDOR', 'ADMIN'), (req, res, next) => 
  ProductoController.crearProducto(req, res, next)
);

router.get("/vendedor/:vendedorId", autenticar, (req, res, next) => 
  ProductoController.listarPorVendedor(req, res, next)
);

router.put("/:id", autenticar, autorizarRoles('VENDEDOR', 'ADMIN'), (req, res, next) => 
  ProductoController.actualizarProducto(req, res, next)
);

router.delete("/:id", autenticar, autorizarRoles('VENDEDOR', 'ADMIN'), (req, res, next) => 
  ProductoController.eliminarProducto(req, res, next)
);

export default router;
