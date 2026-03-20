const { defineConfig } = require('cypress')

module.exports = defineConfig({
  viewportWidth: 1280,
  viewportHeight: 720,
  defaultCommandTimeout: 12000,
  requestTimeout: 15000,
  responseTimeout: 15000,
  pageLoadTimeout: 30000,
  video: true,
  screenshotOnRunFailure: true,

  reporter: 'cypress-mochawesome-reporter',
  reporterOptions: {
    reportDir:        'cypress/reports',
    charts:           true,
    reportPageTitle:  'Reporte de Pruebas – DemoBlaze',
    embeddedScreenshots: true,
    inlineAssets:     true,
    saveAllAttempts:  false
  },

  e2e: {
    baseUrl:     'https://www.demoblaze.com',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    setupNodeEvents(on, config) {
      require('cypress-mochawesome-reporter/plugin')(on)
      return config
    }
  },
  
  chromeWebSecurity: false,
  browser: {
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  }
})
