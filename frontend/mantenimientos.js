const API_URL = "/api/manteni";

const listaEl = document.getElementById("listaMantenimientos");
const inputBusqueda = document.getElementById("buscarMantenimiento");
const vacioEl = document.getElementById("vacio");

const modal = document.getElementById("modalMantenimiento");
const btnNuevo = document.getElementById("btnNuevoMantenimiento");
const btnCancelar = document.getElementById("btnCancelarMantenimiento");
const form = document.getElementById("formMantenimiento");
const errorEl = document.getElementById("errorMantenimiento");

// Helpers de formato
function formatearFecha(fecha) {
    if (!fecha) return "Sin fecha";
    const d = new Date(fecha);
    if (Number.isNaN(d.getTime())) return String(fecha);
    return d.toLocaleDateString("es-SV", { timeZone: "UTC" });
}

function formatearGasto(gasto) {
    if (gasto === null || gasto === undefined || gasto === "") return "—";
    return `$${Number(gasto).toFixed(2)}`;
}

function formatearKilometraje(km) {
    if (km === null || km === undefined || km === "") return "—";
    return `${Number(km).toLocaleString("es-SV")} km`;
}

// Pintar tarjetas del historial
function renderizarMantenimientos(mantenimientos) {
    listaEl.innerHTML = "";

    if (!mantenimientos || mantenimientos.length === 0) {
        vacioEl.style.display = "block";
        return;
    }

    vacioEl.style.display = "none";

    mantenimientos.forEach((m) => {
        const card = document.createElement("article");
        card.className = "vehiculo";
card.innerHTML = `
            <div class="vehiculo-titulo">
                <h2>${m.tipoMantenimiento} — ${m.marca} ${m.modelo}</h2>
                <span class="placa">${m.placa}</span>
            </div>

            <dl class="datos">
                <div>
                    <dt>Fecha realizado</dt>
                    <dd>${formatearFecha(m.fechaRealizado)}</dd>
                </div>
                <div>
                    <dt>Kilometraje</dt>
                    <dd>${formatearKilometraje(m.kilometraje)}</dd>
                </div>
                <div>
                    <dt>Gasto</dt>
                    <dd>${formatearGasto(m.gasto)}</dd>
                </div>
                <div>
                    <dt>Propietario</dt>
                    <dd>${m.propietario}</dd>
                </div>
            </dl>

            <p class="descripcion-texto"><strong>Descripción:</strong> ${m.descripcion}</p>
        `;

        listaEl.appendChild(card);
    });
}

// 1. POST /api/mantenimiento/busqueda (con "" trae todo el historial)
async function buscarMantenimientos(texto = "") {
    try {
        const res = await fetch(`${API_URL}/busqueda`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ termino: texto }),
        });

        const data = await res.json();

        if (!res.ok) {
            renderizarMantenimientos([]);
            return;
        }

        const lista = Array.isArray(data) ? data : (data.mantenimientos || []);
        renderizarMantenimientos(lista);
    } catch (error) {
        console.error("Error al cargar mantenimientos:", error);
    }
}

// 2. POST /api/mantenimiento/registro
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorEl.textContent = "";

    const datos = new FormData(form);
    const nuevoMantenimiento = {
        placa: String(datos.get("placa") || "").trim(),
        tipoMantenimiento: String(datos.get("tipoMantenimiento") || "").trim(),
        fechaRealizado: datos.get("fechaRealizado") || null,
        descripcion: String(datos.get("descripcion") || "").trim(),
        gasto: datos.get("gasto") !== "" ? Number(datos.get("gasto")) : null,
        kilometraje: datos.get("kilometraje") !== "" ? Number(datos.get("kilometraje")) : null,
    };

    try {
        const res = await fetch(`${API_URL}/registro`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(nuevoMantenimiento),
        });

        const data = await res.json();

        if (!res.ok) {
            errorEl.textContent = data.error || "No se pudo registrar el mantenimiento.";
            return;
        }

        modal.close();
        form.reset();
        alert(data.mensaje || "Mantenimiento registrado con éxito.");
        await buscarMantenimientos(inputBusqueda.value.trim());
    } catch (error) {
        console.error("Error al registrar mantenimiento:", error);
        errorEl.textContent = "No se pudo conectar con el servidor.";
    }
});

// Eventos del modal
btnNuevo.addEventListener("click", () => {
    errorEl.textContent = "";
    form.reset();
    modal.showModal();
});

btnCancelar.addEventListener("click", () => {
    modal.close();
});

// Barra de búsqueda con retraso de 300 ms
let temporizador;
inputBusqueda.addEventListener("input", (e) => {
    clearTimeout(temporizador);
    const texto = e.target.value.trim();

    temporizador = setTimeout(() => {
        buscarMantenimientos(texto);
    }, 300);
});

// Carga inicial
document.addEventListener("DOMContentLoaded", () => buscarMantenimientos(""));