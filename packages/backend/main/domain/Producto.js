import  DomainError from '../errors/DomainError.js';

class Producto {
    constructor(vendedor, titulo, descripcion, categorias, precio, moneda, stock, fotos, activo) {
        this.id = null;
        this.vendedor = vendedor;
        this.titulo = titulo;
        this.descripcion = descripcion;
        this.categorias = categorias;
        this.precio = precio;
        this.moneda = moneda;
        this.stock = stock;
        this.fotos = fotos;
        this.activo = activo;
        this.cantidadVendida=0;
    }

    estaDisponible(cantidad) {
        return this.activo && this.stock >= cantidad;
    }

    reducirStock(cantidad) {
        if (cantidad < 0) {
            throw new DomainError('No se puede reducir stock con una cantidad negativa (esto aumentaría el stock).');
        }
        if (this.stock - cantidad < 0) {
            throw new DomainError('No se puede reducir más stock del que hay disponible.');
        }
        this.stock -= cantidad;
    }

    aumentarStock(cantidad) {
        if (cantidad < 0) {
            throw new DomainError('No se puede aumentar stock con una cantidad negativa.');
        }
        this.stock += cantidad;
    }

    aumentarCantidadVendidas(cantidad){
        if (cantidad < 0) {
            throw new DomainError('No se puede aumentar una cantidad negativa las ventas.');
        }
        this.cantidadVendida += cantidad;
    }

}

export default Producto;
