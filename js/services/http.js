// La única función que llama a fetch. Todos los services usan esta.
// Siempre devuelve un objeto con la misma forma:
//   ok      -> true si la API respondió bien (200, 201, 204)
//   estado  -> el código HTTP (0 si no se pudo conectar)
//   datos   -> lo que devolvió la API (null si no devolvió nada)
//   errores -> un mensaje por campo, por ejemplo { cedula: "La cédula es obligatoria" }
//   error   -> un solo mensaje, por ejemplo "No existe"

import { API_URL } from "../config.js";
import { obtenerToken } from "../sesion.js";

export async function peticion(metodo, ruta, cuerpo) {
    const opciones = { method: metodo, headers: {} };

    // Si hay token, se envía en cada petición
    const token = obtenerToken();
    if (token !== null) {
        opciones.headers.Authorization = "Bearer " + token;
    }

    // Si hay datos para enviar, van como JSON
    if (cuerpo !== undefined) {
        opciones.headers["Content-Type"] = "application/json";
        opciones.body = JSON.stringify(cuerpo);
    }

    // Se muestra en la consola cada petición que hace la página
    let aviso = "Petición usada: " + metodo + " " + ruta;
    if (token !== null) {
        aviso = aviso + " (con token)";
    }
    console.log(aviso);

    let respuesta;
    try {
        respuesta = await fetch(API_URL + ruta, opciones);
    } catch (error) {
        console.log("Sin conexión con la API: " + metodo + " " + ruta);
        return { ok: false, estado: 0, datos: null, errores: {}, error: "No se pudo conectar con el servidor" };
    }

    console.log("Respuesta " + respuesta.status + " de " + metodo + " " + ruta);

    // El 204 (borrado) no trae cuerpo
    let datos = null;
    if (respuesta.status !== 204) {
        try {
            datos = await respuesta.json();
        } catch (error) {
            datos = null;
        }
    }

    let errores = {};
    let mensaje = "";
    if (datos !== null && datos.errores !== undefined) {
        errores = datos.errores;
    }
    if (datos !== null && datos.error !== undefined) {
        mensaje = datos.error;
    }

    return { ok: respuesta.ok, estado: respuesta.status, datos: datos, errores: errores, error: mensaje };
}
