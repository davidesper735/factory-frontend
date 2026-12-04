import { peticion } from "./http.js";
import { guardarToken, borrarToken } from "../sesion.js";

export async function registrar(email, password) {
    return await peticion("POST", "/registro", { email: email, password: password });
}

// Si el login sale bien, guarda el token
export async function iniciarSesion(email, password) {
    const resultado = await peticion("POST", "/login", { email: email, password: password });

    if (resultado.ok) {
        guardarToken(resultado.datos.token);
    }
    return resultado;
}

export function cerrarSesion() {
    borrarToken();
}
