import { peticion } from "./http.js";

// GET /consulta  (pública: el cliente consulta sin iniciar sesión)
export async function consultarOrden(cedula, orden) {
    const ruta = "/consulta?cedula=" + encodeURIComponent(cedula) + "&orden=" + encodeURIComponent(orden);
    return await peticion("GET", ruta);
}
