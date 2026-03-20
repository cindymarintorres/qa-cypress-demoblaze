// cypress/pages/HomePage.js
//
// USER INTERFACE (Page Object) – HomePage
// Mapea todos los selectores e interacciones de la página principal.
// En Serenity BDD esto sería un @DefaultUrl + @FindBy (PageObject pattern).
// En Cypress lo implementamos como una clase con métodos de acción.

class HomePage {

  // ── Selectores ────────────────────────────────────────────────────────
  get linkCarrito()   { return cy.get('#cartur') }
  get listaProductos(){ return cy.get('.card-title a') }
  get navbarBrand()   { return cy.get('.navbar-brand') }

  // ── Acciones ──────────────────────────────────────────────────────────

  // Navega al home y espera que carguen los productos (AJAX)
  visitar() {
    cy.visit('/')
    cy.wait(1500)
    return this
  }

  // Hace click en un producto por su nombre exacto
  seleccionarProducto(nombreProducto) {
    cy.contains('.card-title a', nombreProducto).click()
    cy.wait(800)
    return this
  }

  // Navega al carrito
  irAlCarrito() {
    this.linkCarrito.click()
    cy.wait(2000)
    return this
  }

  // Verifica que la página home se cargó correctamente
  debeCargarse() {
    this.navbarBrand.should('be.visible')
    return this
  }
}

module.exports = new HomePage()
