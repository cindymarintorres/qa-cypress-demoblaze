// cypress/support/e2e.js
import 'cypress-mochawesome-reporter/register'

// Ignorar errores no críticos del sitio (Bootstrap/jQuery de DemoBlaze)
Cypress.on('uncaught:exception', (err) => {
  if (
    err.message.includes('bootstrap') ||
    err.message.includes('jQuery') ||
    err.message.includes('Cannot read properties')
  ) {
    return false
  }
})
