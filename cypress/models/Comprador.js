// cypress/models/Comprador.js
//
// MODEL – Representa la entidad "Comprador" con sus datos de formulario.
// En Serenity BDD esto sería un @Value Object o un modelo de datos.
// En Cypress lo implementamos como una clase JS pura.

class Comprador {
  constructor({ nombre, pais, ciudad, tarjeta, mes, anio }) {
    this.nombre  = nombre
    this.pais    = pais
    this.ciudad  = ciudad
    this.tarjeta = tarjeta
    this.mes     = mes
    this.anio    = anio
  }

  // Valida que todos los campos requeridos estén presentes
  esValido() {
    return !!(this.nombre && this.pais && this.ciudad &&
              this.tarjeta && this.mes && this.anio)
  }
}

module.exports = Comprador
