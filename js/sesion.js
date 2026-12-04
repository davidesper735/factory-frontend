// Aquí se guarda y se borra el token. Es lo único que va en localStorage.

const CLAVE_TOKEN = "token";

export function guardarToken(token) {
    localStorage.setItem(CLAVE_TOKEN, token);
}

export function obtenerToken() {
    return localStorage.getItem(CLAVE_TOKEN);
}

export function borrarToken() {
    localStorage.removeItem(CLAVE_TOKEN);
}

// El token tiene 3 partes separadas por puntos. La del medio lleva los datos
// (id, rol y fecha de vencimiento). Esta función las lee.
function leerDatosDelToken() {
    const token = obtenerToken();
    if (token === null) {
        return null;
    }

    try {
        const partes = token.split(".");
        const base64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
        return JSON.parse(atob(base64));
    } catch (error) {
        return null;
    }
}

// true si hay un token guardado y todavía no ha vencido
export function haySesion() {
    const datos = leerDatosDelToken();
    if (datos === null) {
        return false;
    }

    const ahora = Date.now() / 1000;
    if (datos.exp < ahora) {
        borrarToken();
        return false;
    }
    return true;
}

// Sirve solo para mostrar u ocultar botones (por ejemplo "Eliminar").
// La seguridad de verdad la hace la API: aunque alguien cambie esto, el DELETE responde 403.
export function esAdmin() {
    const datos = leerDatosDelToken();
    if (datos === null) {
        return false;
    }
    return datos.rol === "admin";
}
