const CLAVE = "vehiculos";
const modal = document.getElementById("modal");
const formulario = document.getElementById("formulario");
const lista = document.getElementById("lista");
const vacio = document.getElementById("vacio");
const error = document.getElementById("error");
const buscar = document.getElementById("buscar");
const filtro = document.getElementById("filtro");
const CAMPOS = ["placa", "marca", "modelo", "anio", "color", "propietario", "vin", "chasis", "motor"];

// Ignora mayúsculas y tildes al buscar
function normalizar(texto) {
    return String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function filtrados() {
    const texto = normalizar(buscar.value);
    const campos = filtro.value ? [filtro.value] : CAMPOS;
    return vehiculos.filter(v => campos.some(c => normalizar(v[c]).includes(texto)));
}

const ETIQUETAS = {
    anio: "Año", color: "Color", vin: "No. VIN", chasis: "No. Chasis",
    motor: "No. Motor", propietario: "Propietario"
};

function cargar() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE)) || [];
    } catch {
        return [];
    }
}

let vehiculos = cargar();

function crear(etiqueta, clase, texto) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
}

function mostrar() {
    lista.innerHTML = "";
    const visibles = filtrados();
    vacio.hidden = visibles.length > 0;
    vacio.textContent = vehiculos.length
        ? "Ningún vehículo coincide con la búsqueda."
        : "Todavía no hay vehículos registrados.";

    // El más reciente aparece primero
    [...visibles].reverse().forEach(v => {
        const tarjeta = crear("article", "vehiculo");

        const titulo = crear("div", "vehiculo-titulo");
        titulo.append(crear("h2", "", `${v.marca} ${v.modelo}`), crear("span", "placa", v.placa));

        const datos = crear("dl", "datos");
        for (const [campo, nombre] of Object.entries(ETIQUETAS)) {
            const grupo = crear("div");
            grupo.append(crear("dt", "", nombre), crear("dd", "", v[campo]));
            datos.append(grupo);
        }

        const fecha = new Date(v.fechaRegistro).toLocaleString("es-SV");
        tarjeta.append(titulo, datos, crear("p", "fecha", `Registrado: ${fecha}`));
        lista.append(tarjeta);
    });
}

document.getElementById("btnNuevo").addEventListener("click", () => {
    formulario.reset();
    error.textContent = "";
    modal.showModal();
});

document.getElementById("btnCancelar").addEventListener("click", () => modal.close());

formulario.addEventListener("submit", e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(formulario));
    for (const campo in v) v[campo] = v[campo].trim();
    v.placa = v.placa.toUpperCase();


    const anio = Number(v.anio);
    const anioMaximo = new Date().getFullYear() + 1; // permite modelos del próximo año

    if (!Number.isInteger(anio) || anio < 1900 || anio > anioMaximo) {
        error.textContent = `El año debe estar entre 1900 y ${anioMaximo}.`;
        return;
    }
    
    if (Object.values(v).some(valor => valor === "")) {
        error.textContent = "Completa todos los campos.";
        return;
    }
    if (vehiculos.some(x => x.placa === v.placa)) {
        error.textContent = "Ya existe un vehículo con esa placa.";
        return;
    }

    v.idVehiculo = Date.now();
    v.fechaRegistro = new Date().toISOString();

    try {
        localStorage.setItem(CLAVE, JSON.stringify([...vehiculos, v]));
    } catch {
        error.textContent = "No se pudo guardar en este navegador.";
        return;
    }
    vehiculos.push(v);
    modal.close();
    buscar.value = "";
    filtro.value = "";
    mostrar();
});

buscar.addEventListener("input", mostrar);
filtro.addEventListener("change", mostrar);

mostrar();