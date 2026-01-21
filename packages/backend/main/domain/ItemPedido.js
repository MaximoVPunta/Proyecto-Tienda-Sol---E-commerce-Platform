import { z } from 'zod';
import producto from './Producto.js'

const schema = z.object({
  precioUnitario: z.number().nonnegative(),
  cantidad: z.number().nonnegative(),
});


class ItemPedido{

    static schema = schema;

    constructor(producto, cantidad, precioUnitario){
        const result = ItemPedido.schema.safeParse({ cantidad, precioUnitario });
        if (!result.success) {
        throw result.error;
        }
        
        const parsed = result.data;

        this.producto = producto
        this.cantidad = parsed.cantidad
        this.precioUnitario = parsed.precioUnitario
    
    }

    subtotal(){
        return this.cantidad * this.precioUnitario
    }

    stockSuficiente(){
        return this.producto.estaDisponible(this.cantidad)
    }

    obtenerVendedor(){
        return this.producto.vendedor
    }

    vender(){
        return this.producto.aumentarCantidadVendidas(this.cantidad);
    }
}

export default ItemPedido;