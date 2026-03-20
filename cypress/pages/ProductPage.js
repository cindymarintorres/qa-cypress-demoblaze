// cypress/pages/ProductPage.js
//
// USER INTERFACE (Page Object) – ProductPage
// Mapea la página de detalle de un producto individual.

class ProductPage {

  // ── Selectores ────────────────────────────────────────────────────────
  get btnAgregarAlCarrito() { return cy.contains('a.btn', 'Add to cart') }
  get nombreProducto()      { return cy.get('h2.name') }
  get precioProducto()      { return cy.get('h3.price-container') }

  // ── Acciones ──────────────────────────────────────────────────────────

  // Verifica que se cargó la página del producto correcto
  debesMostrarProducto(nombre) {
    this.nombreProducto.should('contain.text', nombre)
    return this
  }

  // Agrega el producto al carrito y acepta el alert
  agregarAlCarrito() {
    // Registrar el handler del alert ANTES de hacer click
    cy.on('window:alert', (texto) => {
      expect(texto).to.include('Product added')
    })
    this.btnAgregarAlCarrito.click()
    cy.wait(1200)
    return this
  }
}

module.exports = new ProductPage()
