export default class ApiError extends Error {
    constructor(message, status = 500) {
        super(message);
        this.status = status;
    }
}
export class NotFoundError extends ApiError {
    constructor(message = 'Recurso no encontrado') {
        super(message, 404);
    }
}

export class ValidationError extends ApiError {
    constructor(message = 'Datos inválidos') {
        super(message, 400);
    }
}

export class PedidoNotFound extends NotFoundError {
    constructor(message = 'Pedido no encontrado') {
        super(message);
        this.name = 'PedidoNotFound';
        this.status = 404;
    }
}

export class ProductoNotFound extends NotFoundError {
    constructor(message = 'Producto no encontrado') {
        super(message);
        this.name = 'ProductoNotFound';
        this.status = 404;
    }
}

export class UnauthorizedError extends ApiError {
    constructor(message = 'No autorizado') {
        super(message, 401);
    }
}

export class ForbiddenError extends ApiError {
    constructor(message = 'Acceso prohibido - Permisos insuficientes') {
        super(message, 403);
    }
}

export class BusinessError extends ValidationError {
    constructor({ message, name, status = 400 }) {
        super(message);
        this.name = name;
        this.status = status;
    }
}


export class PedidoCanceladoError extends BusinessError {
    constructor(message = 'No se puede modificar un pedido cancelado') {
        super({ message, name: 'PedidoCanceladoError' });
    }
}

export class PedidoEstadoInvalidoError extends BusinessError {
    constructor(message = 'Estado de pedido no permitido') {
        super({ message, name: 'PedidoEstadoInvalidoError' });
    }
}

export class PedidoNoCancelableError extends BusinessError {
    constructor(message = 'No se puede cancelar un pedido ya enviado o entregado') {
        super({ message, name: 'PedidoNoCancelableError' });
    }
}

export class PedidoNoEnviableError extends BusinessError {
    constructor(message = 'No se puede enviar este pedido en su estado actual') {
        super({ message, name: 'PedidoNoEnviableError' });
    }
}

export class PedidoTransicionInvalidaError extends BusinessError {
    constructor(message = 'Transición de estado no válida') {
        super({ message, name: 'PedidoTransicionInvalidaError' });
    }
}
