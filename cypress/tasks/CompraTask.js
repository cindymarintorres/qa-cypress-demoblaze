// cypress/tasks/CompraTask.js
//
// TASKS – Acciones de alto nivel que orquestan múltiples Page Objects.
// En Serenity BDD esto sería una clase que implementa @Task con un método
// performAs(). En Cypress lo implementamos como funciones reutilizables
// que combinan Page Objects para ejecutar flujos completos.
//
// Analogía developer:
//   Page Objects = métodos individuales (hacer click, llenar campo)
//   Tasks        = servicios/use-cases (flujo completo de agregar al carrito)

const homePage    = require('../pages/HomePage')
const productPage = require('../pages/ProductPage')
const cartPage    = require('../pages/CartPage')
const Comprador   = require('../models/Comprador')

const CompraTask = {

  // ── TASK: Agregar un producto al carrito ─────────────────────────────
  // Orquesta: home → producto → add to cart
  agregarProductoAlCarrito(nombreProducto) {
    homePage.visitar()
    homePage.seleccionarProducto(nombreProducto)
    productPage.debesMostrarProducto(nombreProducto)
    productPage.agregarAlCarrito()
  },

  // ── TASK: Visualizar el carrito ──────────────────────────────────────
  // Verifica que los productos especificados están en el carrito
  verificarCarrito(productos) {
    homePage.irAlCarrito()
    productos.forEach(p => cartPage.debeContenerProducto(p))
    cartPage.debeMostrarTotal()
  },

  // ── TASK: Completar la compra ─────────────────────────────────────────
  // Llena el formulario y confirma la compra
  completarCompra(datosComprador) {
    const comprador = new Comprador(datosComprador)
    expect(comprador.esValido()).to.be.true
    cartPage.abrirFormularioOrden()
    cartPage.llenarFormulario(comprador)
    cartPage.confirmarCompra()
    cartPage.debesMostrarCompraExitosa()
    cartPage.cerrarModalExito()
  },

  // ── TASK: Flujo completo de compra ────────────────────────────────────
  // Combina todas las tasks anteriores en un solo flujo E2E
  flujoCompletoDeCompra(productos, datosComprador) {
    // 1. Agregar cada producto
    productos.forEach(p => this.agregarProductoAlCarrito(p))
    // 2. Ir al carrito y verificar
    this.verificarCarrito(productos)
    // 3. Completar la compra
    this.completarCompra(datosComprador)
  }

}

module.exports = CompraTask
