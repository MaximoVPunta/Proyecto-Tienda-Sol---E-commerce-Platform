class Notificacion {
    constructor(usuarioDestino, mensaje, fechaAlta){
        this.id=null
        this.usuarioDestino=usuarioDestino
        this.mensaje=mensaje
        this.fechaAlta=fechaAlta
        this.leida=false
        this.fechaLeida=null
    }

    marcarComoLeida(fechaLeida){
        this.leida=true
        this.fechaLeida=fechaLeida
    }
}

export default Notificacion