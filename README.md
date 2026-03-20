# Pruebas E2E y API con Cypress – DemoBlaze
### Ejercicio E2E (Flujo de compra) + Ejercicio APIs (Signup / Login)

---

## Tecnologías utilizadas

| Herramienta | Versión | Descripción |
|---|---|---|
| Node.js | v24.14.0 | Runtime de JavaScript |
| npm | v11.x o superior | Gestor de paquetes |
| Cypress | v13.6.0 | Framework de pruebas E2E y API |
| cypress-mochawesome-reporter | v3.8.0 | Reportes HTML enriquecidos |
| mochawesome-merge | v4.3.0 | Merge de reportes |

**Verificar instalación:**
```bash
node --version   # v24.14.0
npm --version    # 11.9.0
```

---

## Estructura del proyecto

```
qa-cypress-demoblaze/
├── cypress/
│   ├── e2e/
│   │   ├── ejercicio1/
│   │   │   └── compra_e2e.cy.js        ← Tests E2E con Scenario Outline
│   │   └── ejercicio2/
│   │       └── api_demoblaze.cy.js     ← Tests de API con Scenario Outline
│   ├── fixtures/
│   │   ├── datos_compra.json           ← Datos de compradores y productos
│   │   ├── compradores.csv             ← Compradores para Scenario Outline
│   │   └── usuarios_api.csv           ← Casos de API para Scenario Outline
│   ├── models/
│   │   └── Comprador.js               ← Model: entidad comprador
│   ├── pages/
│   │   ├── HomePage.js                ← Page Object: página principal
│   │   ├── ProductPage.js             ← Page Object: página de producto
│   │   └── CartPage.js                ← Page Object: carrito y checkout
│   ├── tasks/
│   │   └── CompraTask.js              ← Tasks: flujos de alto nivel
│   ├── reports/                       ← ⚠️ Se genera al correr los tests
│   ├── videos/                        ← ⚠️ Se genera al correr los tests
│   ├── screenshots/                   ← ⚠️ Se genera si hay tests fallidos
│   └── support/
│       └── e2e.js                     ← Configuración global
├── cypress.config.js                  ← Configuración principal Cypress
├── package.json                       ← Dependencias
├── README.md                          ← Este archivo
└── conclusiones.txt                   ← Hallazgos y conclusiones
```

> **Nota:** Las carpetas `reports/`, `videos/` y `screenshots/` no existen en el repositorio.
> Cypress las **crea automáticamente** la primera vez que ejecutas los tests.

---

## Arquitectura de capas (patrón equivalente a Serenity BDD)

```
┌─────────────────────────────────────────────────────┐
│  Tests (.cy.js)          Describen los escenarios   │
├─────────────────────────────────────────────────────┤
│  Tasks (CompraTask.js)   Flujos de alto nivel       │
├─────────────────────────────────────────────────────┤
│  Pages (Page Objects)    Selectores e interacciones │
├─────────────────────────────────────────────────────┤
│  Models (Comprador.js)   Entidades de datos         │
├─────────────────────────────────────────────────────┤
│  Fixtures (JSON / CSV)   Datos parametrizados       │
└─────────────────────────────────────────────────────┘
```

---

## Paso 1 – Instalar dependencias

```bash
cd qa-cypress-demoblaze
npm install
```
---

Verificar que Cypress se encuentre instalado, segun la configuración del **package.json**

```bash
npx cypress --version
```

## Paso 2 – Ejecutar en modo interactivo

Permite ver las pruebas correr en tiempo real dentro del navegador.

```bash
npm run cy:open
```

En la ventana de Cypress:
1. Seleccionar **E2E Testing**
2. Seleccionar navegador: **Chrome**
3. Click en **Start E2E Testing in Chrome**
4. Seleccionar el spec a correr:
   - `ejercicio1/compra_e2e.cy.js` → Flujo E2E de compra
   - `ejercicio2/api_demoblaze.cy.js` → Pruebas de API


> **Nota para Linux:** La variable `ELECTRON_DISABLE_SANDBOX=1` 
> ya está configurada en el `package.json`. Si por alguna razón 
> necesitas correrlo manualmente:
```bash
ELECTRON_DISABLE_SANDBOX=1 npx cypress open
```
---

## Paso 3 – Ejecutar en modo headless

Corre los tests sin abrir el navegador y genera los reportes automáticamente.

**Solo Ejercicio 1 (E2E):**
```bash
npm run cy:run:e2e
```

**Solo Ejercicio 2 (APIs):**
```bash
npm run cy:run:api
```

**Todos los tests con reporte HTML:**
```bash
npm run cy:run:all
```

Los reportes se generan en:
```
cypress/reports/index.html   ← Abrir en el navegador para ver el informe
```

---

## Paso 4 – Ver el reporte

Después de correr en modo headless, abrir el reporte con:

**Windows:**
```bash
start cypress/reports/index.html
```

**macOS:**
```bash
open cypress/reports/index.html
```

**Linux:**
```bash
xdg-open cypress/reports/index.html
```

El reporte incluye:
- Resumen de tests pasados / fallidos con gráficas
- Screenshots embebidos de los tests fallidos
- Logs detallados de cada paso ejecutado
- Videos de cada ejecución (en `cypress/videos/`)

---

## Paso 5 – Scenario Outline (datos externos)

Los Scenario Outline están parametrizados con datos externos. Para agregar casos nuevos **no es necesario modificar el código**, solo los archivos de datos.

**Ejercicio 1** → `cypress/fixtures/compradores.csv`

| Columna | Descripción |
|---|---|
| id | Identificador del caso |
| nombre | Nombre del comprador |
| pais | País |
| ciudad | Ciudad |
| tarjeta | Número de tarjeta |
| mes | Mes de vencimiento |
| anio | Año de vencimiento |

Para agregar un nuevo comprador:
```csv
C004,Nuevo Usuario,Venezuela,Caracas,4111111111111111,01,2028
```

**Ejercicio 2** → `cypress/fixtures/usuarios_api.csv`

| Columna | Descripción |
|---|---|
| caso | Nombre descriptivo del caso |
| username | Usuario de prueba |
| password | Contraseña |
| endpoint | `signup` o `login` |
| resultado_esperado | Resultado que debe validarse |

---

## Notas

1. El Ejercicio 2 genera un `username` único con `Date.now()` en cada ejecución para evitar conflictos con usuarios ya registrados.

2. Si un test falla por timeout, incrementar el valor en `cypress.config.js`:
```js
defaultCommandTimeout: 15000
```

3. Para limpiar artefactos antes de una nueva ejecución:
```bash
rm -rf cypress/videos cypress/screenshots cypress/reports
```