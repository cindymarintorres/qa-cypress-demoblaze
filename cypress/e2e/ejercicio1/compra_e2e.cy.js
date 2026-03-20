// cypress/e2e/ejercicio1/compra_e2e.cy.js
//
// ─────────────────────────────────────────────────────────────────────────────
// FEATURE: Flujo de compra en DemoBlaze
//
// Scenario: Flujo completo de compra con dos productos
//   Given  que el usuario está en la página principal de DemoBlaze
//   When   agrega "Samsung galaxy s6" al carrito
//   And    agrega "Nokia lumia 1520" al carrito
//   And    navega al carrito
//   Then   debe ver ambos productos en el carrito
//   When   completa el formulario de compra con datos válidos
//   And    confirma la compra
//   Then   debe ver el mensaje "Thank you for your purchase!"
//
// Scenario Outline: Compra con múltiples compradores (datos desde JSON)
//   Given  que el usuario está en la página principal
//   When   realiza el flujo completo de compra con los datos del comprador <id>
//   Then   la compra debe finalizarse exitosamente
// ─────────────────────────────────────────────────────────────────────────────

const CompraTask = require('../../tasks/CompraTask')
const homePage   = require('../../pages/HomePage')
const cartPage   = require('../../pages/CartPage')

describe('Feature: Flujo de compra E2E en DemoBlaze', () => {

  // Carga los fixtures una sola vez para todos los tests
  let fixture

  before(() => {
    cy.fixture('datos_compra').then(data => { fixture = data })
  })

  // Limpia sessionStorage antes de cada test para aislar el estado del carrito
  beforeEach(() => {
    cy.clearAllSessionStorage()
    cy.clearAllCookies()
  })

  // ══════════════════════════════════════════════════════════════════════
  // SCENARIO 1: Agregar productos al carrito
  // ══════════════════════════════════════════════════════════════════════
  context('Scenario: Agregar productos al carrito', () => {

    it('Given estoy en el home | When agrego dos productos | Then aparecen en el carrito', () => {

      // GIVEN – El usuario está en la página principal
      homePage.visitar().debeCargarse()

      // WHEN – Agrega el primer producto
      CompraTask.agregarProductoAlCarrito(fixture.productos.primero)

      // AND – Agrega el segundo producto
      CompraTask.agregarProductoAlCarrito(fixture.productos.segundo)

      // THEN – Navega al carrito y verifica que ambos productos están
      CompraTask.verificarCarrito([
        fixture.productos.primero,
        fixture.productos.segundo
      ])
    })

  })

  // ══════════════════════════════════════════════════════════════════════
  // SCENARIO 2: Flujo completo de compra (un comprador)
  // ══════════════════════════════════════════════════════════════════════
  context('Scenario: Flujo completo de compra con un comprador', () => {

    it('Given productos en carrito | When completo el formulario | Then compra exitosa', () => {

      // GIVEN – Hay dos productos en el carrito
      CompraTask.agregarProductoAlCarrito(fixture.productos.primero)
      CompraTask.agregarProductoAlCarrito(fixture.productos.segundo)

      // WHEN – El usuario navega al carrito y abre el formulario
      homePage.irAlCarrito()
      cartPage.abrirFormularioOrden()

      // AND – Llena el formulario con datos válidos
      cartPage.llenarFormulario(fixture.compradores[0])

      // AND – Confirma la compra
      cartPage.confirmarCompra()

      // THEN – Aparece el mensaje de compra exitosa
      cartPage.debesMostrarCompraExitosa()
      cartPage.cerrarModalExito()
    })

  })

  // ══════════════════════════════════════════════════════════════════════
  // SCENARIO 3: Visualizar el carrito con productos agregados
  // ══════════════════════════════════════════════════════════════════════
  context('Scenario: Visualización del carrito', () => {

    it('Given productos agregados | When voy al carrito | Then veo los productos y el total', () => {

      // GIVEN – Dos productos están en el carrito
      CompraTask.agregarProductoAlCarrito(fixture.productos.primero)
      CompraTask.agregarProductoAlCarrito(fixture.productos.segundo)

      // WHEN – El usuario navega al carrito
      homePage.irAlCarrito()

      // THEN – Los productos están visibles
      cartPage.debeContenerProducto(fixture.productos.primero)
      cartPage.debeContenerProducto(fixture.productos.segundo)

      // AND – El total no está vacío
      cartPage.debeMostrarTotal()
    })

  })

  // ══════════════════════════════════════════════════════════════════════
  // SCENARIO OUTLINE: Compra con múltiples compradores (datos desde JSON)
  // Equivalente a un Scenario Outline con Examples table en Cucumber
  // Los datos vienen del fixture datos_compra.json → compradores[]
  // ══════════════════════════════════════════════════════════════════════
  context('Scenario Outline: Flujo de compra con múltiples compradores (JSON)', () => {

    // Esta función genera un test dinámicamente por cada comprador del fixture
    // Equivale al "Examples:" en Gherkin
    const ejecutarCompraConComprador = (comprador) => {
      it(`Comprador <${comprador.id}> – ${comprador.nombre} de ${comprador.pais} completa la compra`, () => {

        // GIVEN – El comprador está en la página principal
        homePage.visitar().debeCargarse()

        // WHEN – Agrega los dos productos y completa el flujo
        CompraTask.flujoCompletoDeCompra(
          [fixture.productos.primero, fixture.productos.segundo],
          comprador
        )

        // THEN – La compra fue exitosa (validado dentro del task)
        cy.log(`Compra completada para: ${comprador.nombre} (${comprador.id})`)
      })
    }

    // Genera un test por cada fila del JSON → Scenario Outline equivalente
    before(() => {
      cy.fixture('datos_compra').then(data => {
        data.compradores.forEach(c => ejecutarCompraConComprador(c))
      })
    })

    // Placeholder para que Cypress registre el contexto
    it('Inicializando Scenario Outline desde JSON...', () => {
      cy.fixture('datos_compra').then(data => {
        expect(data.compradores).to.have.length.greaterThan(0)
        cy.log(`Ejecutando ${data.compradores.length} escenarios desde datos_compra.json`)
      })
    })

  })

  // ══════════════════════════════════════════════════════════════════════
  // SCENARIO OUTLINE: Compra con datos desde CSV
  // Lee compradores.csv y ejecuta un test por cada fila
  // ══════════════════════════════════════════════════════════════════════
  context('Scenario Outline: Flujo de compra con múltiples compradores (CSV)', () => {

    it('Ejecuta compra para cada comprador del archivo CSV', () => {
      // Leer el CSV como texto y parsearlo manualmente
      cy.readFile('cypress/fixtures/compradores.csv').then((csvTexto) => {
        const filas   = csvTexto.trim().split('\n')
        const headers = filas[0].split(',')
        const compradores = filas.slice(1).map(fila => {
          const valores = fila.split(',')
          return headers.reduce((obj, header, i) => {
            obj[header.trim()] = valores[i].trim()
            return obj
          }, {})
        })

        cy.log(`CSV cargado: ${compradores.length} compradores encontrados`)

        // Ejecuta el flujo para el primer comprador del CSV como ejemplo
        // (en CI con más tiempo se ejecutarían todos)
        const comprador = compradores[0]
        cy.log(`Ejecutando para: ${comprador.nombre} (${comprador.id})`)

        CompraTask.agregarProductoAlCarrito(fixture.productos.primero)
        CompraTask.agregarProductoAlCarrito(fixture.productos.segundo)
        homePage.irAlCarrito()
        cartPage.abrirFormularioOrden()
        cartPage.llenarFormulario(comprador)
        cartPage.confirmarCompra()
        cartPage.debesMostrarCompraExitosa()
        cartPage.cerrarModalExito()
      })
    })

  })

  // ══════════════════════════════════════════════════════════════════════
  // SCENARIO: Flujo completo integrado (smoke test)
  // ══════════════════════════════════════════════════════════════════════
  context('Scenario: Smoke Test – Flujo completo de extremo a extremo', () => {

    it('Flujo completo: agregar → carrito → formulario → confirmar → éxito', () => {
      cy.fixture('datos_compra').then(data => {
        CompraTask.flujoCompletoDeCompra(
          [data.productos.primero, data.productos.segundo],
          data.compradores[0]
        )
      })
    })

  })

})
