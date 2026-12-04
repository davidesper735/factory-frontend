# Factory System (front-end)

Página web del taller de reparaciones Factory System. Consume la API del repositorio del back-end: https://github.com/davidesper735/factory-backend

Hecha con HTML, CSS y JavaScript, sin frameworks. Los datos vienen de la API con `fetch`. El `localStorage` solo guarda el token de sesión.

## Qué hace

- **Registrarse, iniciar y cerrar sesión** (`index.html`). Los errores de cada campo aparecen debajo del campo.
- **CRUD de órdenes de reparación** (`app.html`), con los 6 endpoints de la API:
  - Listar (GET), con buscador (filtra mientras se escribe) y filtro por estado.
  - Ver una orden (GET por id) al abrir la edición.
  - Crear (POST) con el botón "Nueva orden".
  - Editar (PUT) con el botón "Editar".
  - Cambiar solo el estado (PATCH) con el selector de la tabla.
  - Eliminar (DELETE) con ventana de confirmación. Solo lo ve el administrador.
- Si el token vence (la API responde 401), se cierra la sesión y se vuelve al login.
- Es responsive: en celular la tabla se convierte en tarjetas.

## Cómo ejecutarlo

1. Tener la API encendida (ver el README del back-end). Por defecto queda en `http://localhost:3000`.
2. Abrir esta carpeta con un servidor local. Con VS Code, la extensión **Live Server** (clic derecho en `index.html` → *Open with Live Server*).
3. Si la API está en otra dirección, cambiar `API_URL` en `js/config.js`.

Los archivos usan módulos de JavaScript (`import`/`export`), así que no funcionan abriendo el HTML con doble clic: deben abrirse desde un servidor local.

Para ver el botón "Eliminar", el usuario debe ser administrador (ver la sección Roles del README del back-end) y volver a iniciar sesión.

## Estructura

```
proyecto-front/
├── index.html          login y registro
├── app.html            el CRUD de órdenes
├── css/
│   └── estilos.css
└── js/
    ├── config.js       la URL de la API y la lista de estados
    ├── sesion.js       guarda, lee y borra el token
    ├── ui.js           mostrar y limpiar errores, avisos
    ├── pages/          DOM y eventos de cada página
    │   ├── index.page.js
    │   └── app.page.js
    └── services/       aquí van todos los fetch
        ├── http.js              la única función que llama a fetch
        ├── auth.service.js      registro, login y cerrar sesión
        ├── ordenes.service.js   los 6 endpoints de órdenes
        └── consulta.service.js  consulta pública del cliente
```
