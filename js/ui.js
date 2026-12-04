// Funciones pequeñas que usan las dos páginas para mostrar errores y mensajes.

let temporizadorMensaje = null;

// Borra todos los errores de un formulario y quita el borde rojo de los campos
export function limpiarErrores(formulario) {
    const mensajes = formulario.querySelectorAll("[data-error]");
    for (let i = 0; i < mensajes.length; i++) {
        mensajes[i].textContent = "";
    }

    const invalidos = formulario.querySelectorAll(".invalido");
    for (let i = 0; i < invalidos.length; i++) {
        invalidos[i].classList.remove("invalido");
    }
}

// Pone cada error debajo de su campo.
// errores es el objeto que manda la API, por ejemplo { cedula: "La cédula es obligatoria" }
// El nombre del campo (name="cedula") coincide con data-error="cedula".
export function mostrarErrores(formulario, errores) {
    const campos = Object.keys(errores);

    for (let i = 0; i < campos.length; i++) {
        const campo = campos[i];
        const mensaje = formulario.querySelector('[data-error="' + campo + '"]');
        const entrada = formulario.elements[campo];

        if (mensaje !== null) {
            mensaje.textContent = errores[campo];
        }
        if (entrada !== undefined) {
            entrada.classList.add("invalido");
        }
    }

    mostrarErrorGeneral(formulario, "Revisa los campos marcados en rojo");
}

// Un mensaje de error para todo el formulario (arriba)
export function mostrarErrorGeneral(formulario, texto) {
    const aviso = formulario.querySelector('[data-error="general"]');
    if (aviso !== null) {
        aviso.textContent = texto;
    }
}

// Un aviso que se muestra unos segundos y se esconde solo. tipo: "exito" o "error"
export function mostrarMensaje(elemento, texto, tipo) {
    elemento.textContent = texto;
    elemento.className = "mensaje " + tipo;
    elemento.hidden = false;

    clearTimeout(temporizadorMensaje);
    temporizadorMensaje = setTimeout(function () {
        elemento.hidden = true;
    }, 4000);
}

// Saca un texto legible de la respuesta de un service
export function textoDeError(resultado) {
    if (resultado.error !== "") {
        return resultado.error;
    }

    const campos = Object.keys(resultado.errores);
    if (campos.length > 0) {
        return resultado.errores[campos[0]];
    }
    return "Algo salió mal";
}

// Cambia de página
export function irA(pagina) {
    window.location.href = pagina;
}
