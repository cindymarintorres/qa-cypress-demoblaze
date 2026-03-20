// cypress/pages/CartPage.js
//
// USER INTERFACE (Page Object) – CartPage
// Mapea la página del carrito de compras.

class CartPage {

  // ── Selectores ────────────────────────────────────────────────────────
  get tablaProductos()   { return cy.get('tbody#tbodyid') }
  get totalCarrito()     { return cy.get('#totalp') }
  get btnPlaceOrder()    { return cy.contains('button', 'Place Order') }
  get modalOrden()       { return cy.get('#orderModal') }

  // Campos del formulario de orden
  get inputNombre()      { return cy.get('#name') }
  get inputPais()        { return cy.get('#country') }
  get inputCiudad()      { return cy.get('#city') }
  get inputTarjeta()     { return cy.get('#card') }
  get inputMes()         { return cy.get('#month') }
  get inputAnio()        { return cy.get('#year') }
  get btnPurchase()      { return cy.contains('button', 'Purchase') }

  // Modal de confirmación de compra exitosa
  get modalExito()       { return cy.get('.sweet-alert') }
  get tituloExito()      { return cy.get('.sweet-alert h2') }
  get detalleOrden()     { return cy.get('.sweet-alert p.lead') }
  get btnConfirmarExito(){ return cy.get('.sweet-alert button.confirm') }

  // ── Acciones ──────────────────────────────────────────────────────────

  // Verifica que un producto está en el carrito
  debeContenerProducto(nombre) {
    this.tablaProductos.contains(nombre).should('be.visible')
    return this
  }

  // Verifica que el total no está vacío
  debeMostrarTotal() {
    this.totalCarrito.invoke('text').should('not.be.empty')
    return this
  }

  // Abre el formulario de orden
  abrirFormularioOrden() {
    this.btnPlaceOrder.click()
    cy.wait(800)
    this.modalOrden.should('be.visible')
    return this
  }

  // Llena el formulario con un objeto Comprador
  llenarFormulario(comprador) {
    this.inputNombre.clear().type(comprador.nombre)
    this.inputPais.clear().type(comprador.pais)
    this.inputCiudad.clear().type(comprador.ciudad)
    this.inputTarjeta.clear().type(comprador.tarjeta)
    this.inputMes.clear().type(comprador.mes)
    this.inputAnio.clear().type(comprador.anio)
    return this
  }

  // Confirma la compra
  confirmarCompra() {
    this.btnPurchase.click()
    cy.wait(2000)
    return this
  }

  // Valida el modal de compra exitosa
  debesMostrarCompraExitosa() {
    this.modalExito.should('be.visible')
    this.tituloExito.should('contain.text', 'Thank you for your purchase!')
    this.detalleOrden.invoke('text').then((texto) => {
      expect(texto).to.include('Id:')
      expect(texto).to.include('Amount:')
    })
    return this
  }

  // Cierra el modal de éxito
  cerrarModalExito() {
    this.btnConfirmarExito.click()
    return this
  }
}

module.exports = new CartPage()
