import express from "express";
import PedidoController from '../controllers/pedidoController.js';
import { autenticar, autorizarRoles } from '../middelware/autenticacion.js';

const router = express.Router();

// Todas las rutas de pedidos requieren autenticación
router.use(autenticar);

router.post("/", (req, res, next) => 
  PedidoController.crearPedido(req, res, next)
);

router.get("/vendedor", autorizarRoles('VENDEDOR', 'ADMIN'), (req, res, next) => 
  PedidoController.listarPorVendedor(req, res, next)
);

router.get("/", (req, res, next) => 
  PedidoController.listarTodos(req, res, next)
);

router.get("/:id", (req, res, next) => 
  PedidoController.obtenerPedido(req, res, next)
);

// Solo vendedores y admins pueden actualizar estado de pedidos
router.patch("/:id", autorizarRoles('VENDEDOR', 'ADMIN', 'COMPRADOR'), (req, res, next) => 
  PedidoController.actualizarEstadoPedido(req, res, next)
);

export default router;
