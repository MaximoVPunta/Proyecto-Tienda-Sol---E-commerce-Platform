import CambioEstadoPedido from "./CambioEstadoPedido.js"
class Pedido {
    constructor(comprador, items, moneda, direccionEntrega, estado, fechaCreacion, historialEstados = []) {
        this.id = null;
        this.comprador = comprador;
        this.items = items;
        this.moneda = moneda;
        this.direccionEntrega = direccionEntrega;
        this.estado = estado;
        this.fechaCreacion = fechaCreacion;
        this.total = this.calcularTotal();


        this.historialEstados = historialEstados.length > 0 ? historialEstados :
         [ new CambioEstadoPedido( fechaCreacion,estado,{ id: this.id },comprador,"Creación de pedido") ];
    }


    calcularTotal(){
        return this.items.reduce((acc, item) => acc + item.subtotal(), 0);
    }

    actualizarEstado(nuevoEstado, usuario, motivo){ 
        this.estado = nuevoEstado
        const cambioEstado = new CambioEstadoPedido(new Date(), nuevoEstado, {id: this.id}, usuario, motivo)
        this.historialEstados.push(cambioEstado)
    }

    validarStock(){
        return this.items.every(item => item.stockSuficiente());
    }

    getVendedor() {
    return this.items.length > 0 ? this.items[0].obtenerVendedor() : null;
    }


    getDescripcionProductos() {
        return this.items
            .map(i => `${i.producto.titulo} x${i.cantidad}`)
            .join(", ");
    }

    getDireccionCompleta() {
        return `${this.direccionEntrega.calle} ${this.direccionEntrega.altura}`;
    }

    venderProductos() {
        this.items.forEach(item => {
            item.vender();
            item.producto.reducirStock(item.cantidad);
        });
    }

}

export default Pedido;