import { peticion } from "./http.js";

// GET /ordenes  (estado y buscar son opcionales: pasa "" si no los usas)
export async function listarOrdenes(estado, buscar) {
    const partes = [];

    if (estado) {
        partes.push("estado=" + encodeURIComponent(estado));
    }
    if (buscar) {
        partes.push("buscar=" + encodeURIComponent(buscar));
    }

    let ruta = "/ordenes";
    if (partes.length > 0) {
        ruta = ruta + "?" + partes.join("&");
    }
    return await peticion("GET", ruta);
}

// GET /ordenes/:id
export async function obtenerOrden(id) {
    return await peticion("GET", "/ordenes/" + id);
}

// POST /ordenes
export async function crearOrden(datos) {
    return await peticion("POST", "/ordenes", datos);
}

// PUT /ordenes/:id  (reemplaza todos los campos)
export async function reemplazarOrden(id, datos) {
    return await peticion("PUT", "/ordenes/" + id, datos);
}

// PATCH /ordenes/:id  (cambia solo los campos que le pases)
export async function modificarOrden(id, cambios) {
    return await peticion("PATCH", "/ordenes/" + id, cambios);
}

// DELETE /ordenes/:id
export async function eliminarOrden(id) {
    return await peticion("DELETE", "/ordenes/" + id);
}
