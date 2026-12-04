// DOM y eventos de index.html: login y registro

import { haySesion } from "../sesion.js";
import { iniciarSesion, registrar } from "../services/auth.service.js";
import { limpiarErrores, mostrarErrores, mostrarErrorGeneral, mostrarMensaje, textoDeError, irA } from "../ui.js";

const seccionLogin = document.getElementById("seccion-login");
const seccionRegistro = document.getElementById("seccion-registro");
const formLogin = document.getElementById("form-login");
const formRegistro = document.getElementById("form-registro");
const botonIrRegistro = document.getElementById("ir-registro");
const botonIrLogin = document.getElementById("ir-login");
const aviso = document.getElementById("aviso");

// Si ya hay una sesión abierta, se pasa directo al panel
if (haySesion()) {
    irA("app.html");
}

function verLogin() {
    seccionRegistro.hidden = true;
    seccionLogin.hidden = false;
}

function verRegistro() {
    seccionLogin.hidden = true;
    seccionRegistro.hidden = false;
}

botonIrRegistro.addEventListener("click", function () {
    limpiarErrores(formLogin);
    verRegistro();
});

botonIrLogin.addEventListener("click", function () {
    limpiarErrores(formRegistro);
    verLogin();
});

formLogin.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    limpiarErrores(formLogin);

    const email = formLogin.elements.email.value.trim();
    const password = formLogin.elements.password.value;

    const resultado = await iniciarSesion(email, password);

    if (resultado.ok) {
        irA("app.html");
        return;
    }

    // 400: falta o está mal algún campo -> un error debajo de cada uno
    if (resultado.estado === 400) {
        mostrarErrores(formLogin, resultado.errores);
        return;
    }

    // 401 (clave incorrecta) u otro error -> un mensaje arriba del formulario
    mostrarErrorGeneral(formLogin, textoDeError(resultado));
});

formRegistro.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    limpiarErrores(formRegistro);

    const email = formRegistro.elements.email.value.trim();
    const password = formRegistro.elements.password.value;

    const resultado = await registrar(email, password);

    if (resultado.ok) {
        formRegistro.reset();
        verLogin();
        formLogin.elements.email.value = email;
        mostrarMensaje(aviso, "Cuenta creada. Ahora inicia sesión.", "exito");
        return;
    }

    // 400 (datos mal) o 409 (email repetido): los dos traen errores por campo
    if (resultado.estado === 400 || resultado.estado === 409) {
        mostrarErrores(formRegistro, resultado.errores);
        return;
    }

    mostrarErrorGeneral(formRegistro, textoDeError(resultado));
});
