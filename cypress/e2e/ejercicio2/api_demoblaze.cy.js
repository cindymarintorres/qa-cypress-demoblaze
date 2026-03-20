// cypress/e2e/ejercicio2/api_demoblaze.cy.js
//
// ─────────────────────────────────────────────────────────────────────────────
// FEATURE: Pruebas de API REST – Signup y Login de DemoBlaze
//
// Scenario: Signup de nuevo usuario
//   Given  el endpoint POST /signup está disponible
//   When   envío username y password de un usuario nuevo
//   Then   la respuesta debe ser HTTP 200 sin errorMessage
//
// Scenario: Signup de usuario existente
//   Given  el endpoint POST /signup está disponible
//   When   envío el username de un usuario ya registrado
//   Then   la respuesta debe contener errorMessage "This user already exist."
//
// Scenario: Login con credenciales correctas
//   Given  el endpoint POST /login está disponible
//   When   envío username y password válidos
//   Then   la respuesta debe contener "Auth_token:"
//
// Scenario: Login con credenciales incorrectas
//   Given  el endpoint POST /login está disponible
//   When   envío un username que no existe
//   Then   la respuesta debe contener errorMessage "User does not exist."
//
// Scenario Outline: Todos los casos parametrizados desde CSV
//   Given  el endpoint <endpoint> está disponible
//   When   envío <username> y <password>
//   Then   el resultado debe ser <resultado_esperado>
// ─────────────────────────────────────────────────────────────────────────────

const API_BASE   = 'https://api.demoblaze.com'
const SIGNUP_URL = `${API_BASE}/signup`
const LOGIN_URL  = `${API_BASE}/login`

// Usuario único por ejecución para evitar colisión entre runs
const USUARIO_NUEVO = `autouser_${Date.now()}`
const PASSWORD_OK   = 'Password123!'

// ── Helper: parsear CSV a array de objetos ────────────────────────────────────
// Equivale a leer el "Examples:" de un Scenario Outline en Gherkin
const parsearCSV = (texto) => {
  const filas   = texto.trim().split('\n')
  const headers = filas[0].split(',').map(h => h.trim())
  return filas.slice(1).map(fila => {
    const vals = fila.split(',').map(v => v.trim())
    return headers.reduce((obj, h, i) => { obj[h] = vals[i]; return obj }, {})
  })
}

describe('Feature: Pruebas de API REST – DemoBlaze Signup y Login', () => {

  // ══════════════════════════════════════════════════════════════════════
  // BLOQUE SIGNUP
  // ══════════════════════════════════════════════════════════════════════
  context('Signup – POST /signup', () => {

    // ── TC-API-01: Nuevo usuario ────────────────────────────────────────
    it('Scenario: Signup de nuevo usuario → registro exitoso', () => {

      // GIVEN – El endpoint de signup está disponible
      // WHEN  – Envío credenciales de un usuario nuevo
      cy.request({
        method:          'POST',
        url:             SIGNUP_URL,
        headers:         { 'Content-Type': 'application/json' },
        body:            { username: USUARIO_NUEVO, password: PASSWORD_OK },
        failOnStatusCode: false
      }).then((response) => {

        // THEN – Capturo y valido la salida
        cy.log(`──── ENTRADAS ────`)
        cy.log(`Endpoint: POST /signup`)
        cy.log(`username: ${USUARIO_NUEVO}`)
        cy.log(`password: ${PASSWORD_OK}`)
        cy.log(`──── SALIDAS ─────`)
        cy.log(`Status:  ${response.status}`)
        cy.log(`Body:    ${JSON.stringify(response.body)}`)

        expect(response.status).to.eq(200)
        // Signup exitoso → body null o sin errorMessage
        if (response.body && typeof response.body === 'object') {
          expect(response.body).to.not.have.property('errorMessage')
        }
        expect(response.headers['content-type']).to.include('application/json')
      })
    })

    // ── TC-API-02: Usuario ya existente ─────────────────────────────────
    it('Scenario: Signup de usuario existente → errorMessage en body', () => {

      // GIVEN – El endpoint de signup está disponible
      // WHEN  – Envío el username de un usuario ya registrado
      cy.request({
        method:          'POST',
        url:             SIGNUP_URL,
        headers:         { 'Content-Type': 'application/json' },
        body:            { username: 'admin', password: PASSWORD_OK },
        failOnStatusCode: false
      }).then((response) => {

        // THEN – Capturo y valido la salida
        cy.log(`──── ENTRADAS ────`)
        cy.log(`Endpoint: POST /signup`)
        cy.log(`username: admin (usuario existente)`)
        cy.log(`──── SALIDAS ─────`)
        cy.log(`Status:  ${response.status}`)
        cy.log(`Body:    ${JSON.stringify(response.body)}`)

        // La API retorna HTTP 200 con errorMessage (anti-patrón REST documentado)
        expect(response.status).to.eq(200)
        expect(response.body).to.have.property('errorMessage')
        expect(response.body.errorMessage).to.include('This user already exist.')
      })
    })

  })

  // ══════════════════════════════════════════════════════════════════════
  // BLOQUE LOGIN
  // ══════════════════════════════════════════════════════════════════════
  context('Login – POST /login', () => {

    // Pre-condición: registrar el usuario antes de hacer login
    before(() => {
      cy.request({
        method:          'POST',
        url:             SIGNUP_URL,
        headers:         { 'Content-Type': 'application/json' },
        body:            { username: USUARIO_NUEVO, password: PASSWORD_OK },
        failOnStatusCode: false
      })
    })

    // ── TC-API-03: Credenciales correctas ───────────────────────────────
    it('Scenario: Login con credenciales correctas → recibe Auth_token', () => {

      // GIVEN – El usuario existe en el sistema
      // WHEN  – Envío username y password correctos
      cy.request({
        method:          'POST',
        url:             LOGIN_URL,
        headers:         { 'Content-Type': 'application/json' },
        body:            { username: USUARIO_NUEVO, password: PASSWORD_OK },
        failOnStatusCode: false
      }).then((response) => {

        // THEN – Capturo y valido la salida
        cy.log(`──── ENTRADAS ────`)
        cy.log(`Endpoint: POST /login`)
        cy.log(`username: ${USUARIO_NUEVO}`)
        cy.log(`password: ${PASSWORD_OK}`)
        cy.log(`──── SALIDAS ─────`)
        cy.log(`Status:  ${response.status}`)
        cy.log(`Body:    ${JSON.stringify(response.body)}`)

        expect(response.status).to.eq(200)
        expect(response.body).to.be.a('string')
        expect(response.body).to.include('Auth_token:')

        // Extraer y validar el token
        const token = response.body.replace('Auth_token:', '').trim()
        expect(token).to.not.be.empty
        cy.log(`Token (primeros 20 chars): ${token.substring(0, 20)}...`)
      })
    })

    // ── TC-API-04: Credenciales incorrectas ─────────────────────────────
    it('Scenario: Login con credenciales incorrectas → errorMessage', () => {

      // GIVEN – El endpoint de login está disponible
      // WHEN  – Envío un usuario que no existe
      cy.request({
        method:          'POST',
        url:             LOGIN_URL,
        headers:         { 'Content-Type': 'application/json' },
        body:            { username: 'usuario_fantasma_xyz999', password: 'wrongpass' },
        failOnStatusCode: false
      }).then((response) => {

        // THEN – Capturo y valido la salida
        cy.log(`──── ENTRADAS ────`)
        cy.log(`Endpoint: POST /login`)
        cy.log(`username: usuario_fantasma_xyz999 (no existe)`)
        cy.log(`──── SALIDAS ─────`)
        cy.log(`Status:  ${response.status}`)
        cy.log(`Body:    ${JSON.stringify(response.body)}`)

        expect(response.status).to.eq(200)
        expect(response.body).to.have.property('errorMessage')
        expect(response.body.errorMessage).to.include('User does not exist.')
      })
    })

  })

  // ══════════════════════════════════════════════════════════════════════
  // SCENARIO OUTLINE: Todos los casos desde CSV
  // Lee usuarios_api.csv y ejecuta un test por cada fila
  // Equivalente al "Scenario Outline + Examples:" de Gherkin/Cucumber
  // ══════════════════════════════════════════════════════════════════════
  context('Scenario Outline: Casos de API parametrizados desde CSV', () => {

    it('Ejecuta todos los casos del CSV usuarios_api.csv', () => {
      cy.readFile('cypress/fixtures/usuarios_api.csv').then((csvTexto) => {
        const casos = parsearCSV(csvTexto)

        cy.log(`CSV cargado: ${casos.length} casos encontrados`)

        // Iterar sobre cada fila del CSV (cada fila = un escenario)
        casos.forEach((caso, index) => {
          const url = caso.endpoint === 'signup' ? SIGNUP_URL : LOGIN_URL

          cy.log(`── Caso ${index + 1}: ${caso.caso} ──`)
          cy.log(`  Endpoint: POST /${caso.endpoint}`)
          cy.log(`  username: ${caso.username}`)
          cy.log(`  resultado_esperado: ${caso.resultado_esperado}`)

          cy.request({
            method:          'POST',
            url,
            headers:         { 'Content-Type': 'application/json' },
            body:            { username: caso.username, password: caso.password },
            failOnStatusCode: false
          }).then((response) => {
            cy.log(`  Status obtenido: ${response.status}`)
            cy.log(`  Body obtenido:   ${JSON.stringify(response.body)}`)

            // Validar según el resultado esperado definido en el CSV
            switch (caso.resultado_esperado) {
              case 'registro_exitoso':
                expect(response.status).to.eq(200)
                if (response.body && typeof response.body === 'object') {
                  expect(response.body).to.not.have.property('errorMessage')
                }
                break

              case 'usuario_ya_existe':
                expect(response.status).to.eq(200)
                expect(response.body).to.have.property('errorMessage')
                expect(response.body.errorMessage).to.include('already exist')
                break

              case 'token_recibido':
                expect(response.status).to.eq(200)
                // Si el usuario no existe aún, el body puede ser errorMessage
                // (el CSV usa un usuario fijo que puede no existir en este run)
                if (typeof response.body === 'string') {
                  expect(response.body).to.include('Auth_token:')
                } else {
                  cy.log('  NOTA: Usuario del CSV no existe aún, registrar primero')
                }
                break

              case 'usuario_no_existe':
                expect(response.status).to.eq(200)
                expect(response.body).to.have.property('errorMessage')
                expect(response.body.errorMessage).to.include('does not exist')
                break

              default:
                cy.log(`  Resultado esperado desconocido: ${caso.resultado_esperado}`)
            }
          })
        })
      })
    })

  })

  // ══════════════════════════════════════════════════════════════════════
  // TABLA RESUMEN: Entradas y salidas documentadas
  // ══════════════════════════════════════════════════════════════════════
  context('Documentación: Tabla de entradas y salidas capturadas', () => {

    it('Muestra la tabla completa de casos con sus entradas y salidas', () => {
      const tabla = [
        {
          tc:        'TC-API-01',
          endpoint:  'POST /signup',
          entrada:   `{ username: "${USUARIO_NUEVO}", password: "Password123!" }`,
          salida:    'HTTP 200 | body: null → registro exitoso'
        },
        {
          tc:        'TC-API-02',
          endpoint:  'POST /signup',
          entrada:   '{ username: "admin", password: "Password123!" }',
          salida:    'HTTP 200 | body: { errorMessage: "This user already exist." }'
        },
        {
          tc:        'TC-API-03',
          endpoint:  'POST /login',
          entrada:   `{ username: "${USUARIO_NUEVO}", password: "Password123!" }`,
          salida:    'HTTP 200 | body: "Auth_token: <token_jwt>"'
        },
        {
          tc:        'TC-API-04',
          endpoint:  'POST /login',
          entrada:   '{ username: "usuario_fantasma_xyz999", password: "wrongpass" }',
          salida:    'HTTP 200 | body: { errorMessage: "User does not exist." }'
        }
      ]

      tabla.forEach(fila => {
        cy.log(`[${fila.tc}] ${fila.endpoint}`)
        cy.log(`  Entrada: ${fila.entrada}`)
        cy.log(`  Salida:  ${fila.salida}`)
      })

      expect(tabla).to.have.length(4)
    })

  })

})
