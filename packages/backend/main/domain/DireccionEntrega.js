class DireccionEntrega{
   constructor(calleEntrega, alturaEntrega, piso, departamento, codigoPostal, ciudad, provincia, pais, latitud, longitud){
    this.calleEntrega=calleEntrega;
    this.alturaEntrega=alturaEntrega;
    this.departamento=departamento;
    this.codigoPostal=codigoPostal;
    this.ciudad=ciudad;
    this.provincia=provincia;
    this.pais=pais;
    this.latitud=latitud;
    this.longitud=longitud;
   } 
}

export default {DireccionEntrega}