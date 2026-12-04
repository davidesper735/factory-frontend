// DOM y eventos de app.html: el CRUD de órdenes

import { haySesion, esAdmin } from "../sesion.js";
import { cerrarSesion } from "../services/auth.service.js";
import { listarOrdenes, obtenerOrden, crearOrden, reemplazarOrden, modificarOrden, eliminarOrden } from "../services/ordenes.service.js";
import { ESTADOS } from "../config.js";
import { limpiarErrores, mostrarErrores, mostrarErrorGeneral, mostrarMensaje, textoDeError, irA } from "../ui.js";

// ---------- Elementos de la página ----------
const cuerpoTabla = document.getElementById("cuerpo-tabla");
const textoVacio = document.getElementById("vacio");
const aviso = document.getElementById("mensaje");
const etiquetaRol = document.getElementById("rol");
const buscador = document.getElementById("buscador");
const filtroEstado = document.getElementById("filtro-estado");
const botonNueva = document.getElementById("boton-nueva");
const botonSalir = document.getElementById("boton-salir");

const dialogoOrden = document.getElementById("dialogo-orden");
const formOrden = document.getElementById("form-orden");
const tituloOrden = document.getElementById("titulo-orden");
const selectEstadoForm = document.getElementById("orden-estado");
const botonCancelarOrden = document.getElementById("cancelar-orden");

const dialogoEliminar = document.getElementById("dialogo-eliminar");
const tituloEliminar = document.getElementById("titulo-eliminar");
const resumenEliminar = document.getElementById("resumen-eliminar");
const errorEliminar = document.getElementById("error-eliminar");
const botonCancelarEliminar = document.getElementById("cancelar-eliminar");
const botonConfirmarEliminar = document.getElementById("confirmar-eliminar");

const CAMPOS_FORMULARIO = ["cliente", "cedula", "telefono", "equipo", "falla", "diagnostico", "estado"];

// ---------- Variables que recuerdan qué se está haciendo ----------
let idEnEdicion = null;      // null = creando una orden; un número = editando esa orden
let idPorEliminar = null;    // la orden que se va a eliminar
let temporizadorBusqueda = null;

// ---------- Funciones de apoyo ----------

// Si la API responde 401, el token venció: se cierra la sesión y se vuelve al login
function sesionVencida(resultado) {
    if (resultado.estado === 401) {
        cerrarSesion();
        irA("index.html");
        return true;
    }
    return false;
}

function agregarOpcion(select, valor, texto) {
    const opcion = document.createElement("option");
    opcion.value = valor;
    opcion.textContent = texto;
    select.appendChild(opcion);
}

// Un select con los 5 estados, con el estado dado ya seleccionado
function crearSelectEstado(estadoActual) {
    const select = document.createElement("select");
    for (let i = 0; i < ESTADOS.length; i++) {
        agregarOpcion(select, ESTADOS[i], ESTADOS[i]);
    }
    select.value = estadoActual;
    return select;
}

// Una celda de la tabla. contenido puede ser un texto o un elemento (botón, select)
function crearCelda(etiqueta, contenido) {
    const celda = document.createElement("td");
    celda.setAttribute("data-label", etiqueta);

    if (typeof contenido === "string") {
        celda.textContent = contenido;
    } else {
        celda.appendChild(contenido);
    }
    return celda;
}

function crearBoton(texto, clase) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "boton pequeno " + clase;
    boton.textContent = texto;
    return boton;
}

// ---------- LEER: listar y pintar la tabla ----------

function crearFila(orden) {
    const fila = document.createElement("tr");

    // Estado: un select que al cambiar envía un PATCH
    const selectEstado = crearSelectEstado(orden.estado);
    selectEstado.addEventListener("change", function () {
        cambiarEstado(orden.id, selectEstado.value);
    });

    // Botones de la fila
    const acciones = document.createElement("div");
    acciones.className = "acciones";

    const botonEditar = crearBoton("Editar", "secundario");
    botonEditar.addEventListener("click", function () {
        abrirEdicion(orden.id);
    });
    acciones.appendChild(botonEditar);

    // Eliminar solo lo ve el administrador (la API también lo exige)
    if (esAdmin()) {
        const botonEliminar = crearBoton("Eliminar", "peligro");
        botonEliminar.addEventListener("click", function () {
            pedirConfirmacion(orden);
        });
        acciones.appendChild(botonEliminar);
    }

    const fecha = new Date(orden.creado_en).toLocaleDateString("es-CO");

    fila.appendChild(crearCelda("N.º", "#" + orden.id));
    fila.appendChild(crearCelda("Cliente", orden.cliente));
    fila.appendChild(crearCelda("Equipo", orden.equipo));
    fila.appendChild(crearCelda("Falla", orden.falla));
    fila.appendChild(crearCelda("Estado", selectEstado));
    fila.appendChild(crearCelda("Ingreso", fecha));
    fila.appendChild(crearCelda("Acciones", acciones));
    return fila;
}

function pintarTabla(ordenes) {
    cuerpoTabla.textContent = "";
    textoVacio.hidden = ordenes.length > 0;

    for (let i = 0; i < ordenes.length; i++) {
        cuerpoTabla.appendChild(crearFila(ordenes[i]));
    }
}

async function cargarOrdenes() {
    const resultado = await listarOrdenes(filtroEstado.value, buscador.value.trim());

    if (sesionVencida(resultado)) {
        return;
    }
    if (!resultado.ok) {
        mostrarMensaje(aviso, textoDeError(resultado), "error");
        return;
    }
    pintarTabla(resultado.datos);
}

// ---------- ACTUALIZAR (PATCH): cambiar solo el estado ----------

async function cambiarEstado(id, estado) {
    const resultado = await modificarOrden(id, { estado: estado });

    if (sesionVencida(resultado)) {
        return;
    }

    if (resultado.ok) {
        mostrarMensaje(aviso, "Orden #" + id + ": estado cambiado a " + estado, "exito");
    } else {
        mostrarMensaje(aviso, textoDeError(resultado), "error");
    }

    // Se vuelve a pedir la lista para que la tabla muestre lo que quedó guardado
    await cargarOrdenes();
}

// ---------- CREAR (POST) y ACTUALIZAR (PUT): el formulario ----------

function leerFormulario() {
    const datos = {};
    for (let i = 0; i < CAMPOS_FORMULARIO.length; i++) {
        const campo = CAMPOS_FORMULARIO[i];
        datos[campo] = formOrden.elements[campo].value.trim();
    }
    return datos;
}

function llenarFormulario(orden) {
    for (let i = 0; i < CAMPOS_FORMULARIO.length; i++) {
        const campo = CAMPOS_FORMULARIO[i];
        formOrden.elements[campo].value = orden[campo];
    }
}

function abrirNueva() {
    idEnEdicion = null;
    tituloOrden.textContent = "Nueva orden de reparación";
    limpiarErrores(formOrden);
    formOrden.reset();
    dialogoOrden.showModal();
}

// Antes de editar se pide la orden a la API (GET por id) para tener los datos al día
async function abrirEdicion(id) {
    const resultado = await obtenerOrden(id);

    if (sesionVencida(resultado)) {
        return;
    }
    if (!resultado.ok) {
        mostrarMensaje(aviso, textoDeError(resultado), "error");
        await cargarOrdenes();
        return;
    }

    idEnEdicion = id;
    tituloOrden.textContent = "Editar orden #" + id;
    limpiarErrores(formOrden);
    llenarFormulario(resultado.datos);
    dialogoOrden.showModal();
}

async function guardarOrden(evento) {
    evento.preventDefault();
    limpiarErrores(formOrden);

    const datos = leerFormulario();
    const estabaCreando = idEnEdicion === null;

    let resultado;
    if (estabaCreando) {
        resultado = await crearOrden(datos);
    } else {
        resultado = await reemplazarOrden(idEnEdicion, datos);
    }

    if (sesionVencida(resultado)) {
        return;
    }

    if (resultado.ok) {
        dialogoOrden.close();

        let texto = "Orden #" + resultado.datos.id + " actualizada";
        if (estabaCreando) {
            texto = "Orden #" + resultado.datos.id + " creada";
        }
        mostrarMensaje(aviso, texto, "exito");
        await cargarOrdenes();
        return;
    }

    // 400: un error debajo de cada campo
    if (resultado.estado === 400) {
        mostrarErrores(formOrden, resultado.errores);
        return;
    }

    // 404 u otro error: un mensaje arriba del formulario
    mostrarErrorGeneral(formOrden, textoDeError(resultado));
}

// ---------- ELIMINAR (DELETE) con confirmación ----------

function pedirConfirmacion(orden) {
    idPorEliminar = orden.id;
    tituloEliminar.textContent = "¿Eliminar la orden #" + orden.id + "?";
    resumenEliminar.textContent = orden.cliente + " - " + orden.equipo;
    errorEliminar.textContent = "";
    dialogoEliminar.showModal();
}

async function confirmarEliminar() {
    const id = idPorEliminar;
    const resultado = await eliminarOrden(id);

    if (sesionVencida(resultado)) {
        return;
    }

    if (resultado.ok) {
        dialogoEliminar.close();
        mostrarMensaje(aviso, "Orden #" + id + " eliminada", "exito");
        await cargarOrdenes();
        return;
    }

    // La orden ya no existía: se cierra la ventana y se actualiza la tabla
    if (resultado.estado === 404) {
        dialogoEliminar.close();
        mostrarMensaje(aviso, "La orden #" + id + " ya no existe", "error");
        await cargarOrdenes();
        return;
    }

    // 403 u otro error: se muestra dentro de la ventana
    errorEliminar.textContent = textoDeError(resultado);
}

// ---------- Eventos ----------

function iniciar() {
    // Opciones de los selects (se arman desde la lista de estados)
    agregarOpcion(filtroEstado, "", "Todos los estados");
    for (let i = 0; i < ESTADOS.length; i++) {
        agregarOpcion(filtroEstado, ESTADOS[i], ESTADOS[i]);
        agregarOpcion(selectEstadoForm, ESTADOS[i], ESTADOS[i]);
    }

    // Etiqueta con el rol de quien inició sesión
    let textoRol = "Usuario";
    if (esAdmin()) {
        textoRol = "Administrador";
    }
    etiquetaRol.textContent = textoRol;

    // Buscador: filtra mientras se escribe (espera 300 ms después de la última tecla)
    buscador.addEventListener("input", function () {
        clearTimeout(temporizadorBusqueda);
        temporizadorBusqueda = setTimeout(cargarOrdenes, 300);
    });
    filtroEstado.addEventListener("change", cargarOrdenes);

    botonNueva.addEventListener("click", abrirNueva);
    formOrden.addEventListener("submit", guardarOrden);
    botonCancelarOrden.addEventListener("click", function () {
        dialogoOrden.close();
    });

    botonCancelarEliminar.addEventListener("click", function () {
        dialogoEliminar.close();
    });
    botonConfirmarEliminar.addEventListener("click", confirmarEliminar);

    botonSalir.addEventListener("click", function () {
        cerrarSesion();
        irA("index.html");
    });

    cargarOrdenes();
}

// Sin sesión no se muestra nada: se vuelve al login
if (haySesion()) {
    iniciar();
} else {
    irA("index.html");
}
