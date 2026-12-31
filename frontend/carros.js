const API_URL = "/api/vehiculo";

const listaEl = document.getElementById("listaCarros");
const inputBusqueda = document.getElementById("buscar");
const vacioEl = document.getElementById("vacio");

const modalEditar = document.getElementById("modalEditarCarro");
const formEditar = document.getElementById("formEditarCarro");
const inputPropietario = document.getElementById("inputPropietario");
const errorEditarEl = document.getElementById("errorEditarCarro");
const btnCancelarEditar = document.getElementById("btnCancelarEditar");

let idVehiculoEditando = null;

// Formatear fecha de TiDB (YYYY-MM-DD...) a DD/MM/YYYY
function formatearFecha(fecha) {
    if (!fecha) return "Sin fecha";
    const d = new Date(fecha);
    if (Number.isNaN(d.getTime())) return String(fecha);
    return d.toLocaleDateString("es-SV");
}

// Pintar las tarjetas con tu estructura exacta
function renderizarCarros(carros) {
    listaEl.innerHTML = "";

    if (!carros || carros.length === 0) {
        vacioEl.style.display = "block";
        return;
    }

    vacioEl.style.display = "none";

    carros.forEach((carro) => {
        const card = document.createElement("article");
        card.className = "vehiculo";
        card.innerHTML = `
            <div class="vehiculo-titulo">
                <h2>${carro.marca} ${carro.modelo}</h2>
                <span class="placa">${carro.placa}</span>
            </div>

            <dl class="datos">
                <div>
                    <dt>Año</dt>
                    <dd>${carro.anio}</dd>
                </div>
                <div>
                    <dt>Color</dt>
                    <dd>${carro.color}</dd>
                </div>
                <div>
                    <dt>No. VIN</dt>
                    <dd>${carro.noVin}</dd>
                </div>
                <div>
                    <dt>No. Chasis</dt>
                    <dd>${carro.noChasis}</dd>
                </div>
                <div>
                    <dt>No. Motor</dt>
                    <dd>${carro.noMotor}</dd>
                </div>
                <div>
                    <dt>Propietario</dt>
                    <dd>${carro.propietario}</dd>
                </div>
            </dl>

            <div class="vehiculo-pie">
                <p class="fecha">Registrado: ${formatearFecha(carro.fechaRegistro)}</p>
                <div class="acciones-tarjeta">
                    <button 
                        type="button" 
                        class="btn-mini btn-editar"
                        data-id="${carro.idVehiculo}"
                        data-propietario="${carro.propietario}">
                        Editar propietario
                    </button>
                    <button 
                        type="button" 
                        class="btn-mini peligro btn-eliminar"
                        data-id="${carro.idVehiculo}">
                        Eliminar
                    </button>
                </div>
            </div>
        `;
        listaEl.appendChild(card);
    });
}

// 1. GET /api/vehiculo/carros
async function cargarCarros() {
    try {
        const res = await fetch(`${API_URL}/carros`);
        const data = await res.json();

        if (!res.ok) {
            alert(data.error || "Error al cargar los vehículos.");
            return;
        }

        const carros = Array.isArray(data) ? data : (data.carros || []);
        renderizarCarros(carros);
    } catch (error) {
        console.error("Error de conexión al cargar carros:", error);
    }
}

// 2. POST /api/vehiculo/busquedaCarros
// 2. POST /api/vehiculo/busquedaCarros
async function buscarCarros(texto) {
    try {
        const res = await fetch(`${API_URL}/busquedaCarros`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ termino: texto }),
        });

        const data = await res.json();

        if (!res.ok) {
            renderizarCarros([]);
            return;
        }

        const carros = Array.isArray(data) ? data : (data.carros || []);
        renderizarCarros(carros);
    } catch (error) {
        console.error("Error al buscar carros:", error);
    }
}

// 3. PUT /api/vehiculo/actualizarPropietario/:idVehiculo
formEditar.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorEditarEl.textContent = "";

    const nuevoPropietario = inputPropietario.value.trim();
    if (!nuevoPropietario || !idVehiculoEditando) return;

    try {
        const res = await fetch(`${API_URL}/actualizarPropietario/${idVehiculoEditando}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ propietario: nuevoPropietario }),
        });

        const data = await res.json();

        if (!res.ok) {
            errorEditarEl.textContent = data.error || "No se pudo actualizar el propietario.";
            return;
        }

        modalEditar.close();
        idVehiculoEditando = null;
        await cargarCarros();
    } catch (error) {
        console.error("Error al actualizar propietario:", error);
        errorEditarEl.textContent = "No se pudo conectar con el servidor.";
    }
});

// 4. DELETE /api/vehiculo/eliminar/:idVehiculo
async function eliminarCarro(idVehiculo) {
    if (!confirm("¿Seguro que deseas eliminar este vehículo?")) return;

    try {
        const res = await fetch(`${API_URL}/eliminar/${idVehiculo}`, {
            method: "DELETE",
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.error || "No se pudo eliminar el vehículo.");
            return;
        }

        await cargarCarros();
    } catch (error) {
        console.error("Error al eliminar vehículo:", error);
        alert("No se pudo conectar con el servidor.");
    }
}

// Eventos de botones dentro de las tarjetas
listaEl.addEventListener("click", (e) => {
    const btnEditar = e.target.closest(".btn-editar");
    if (btnEditar) {
        idVehiculoEditando = btnEditar.dataset.id;
        inputPropietario.value = btnEditar.dataset.propietario || "";
        errorEditarEl.textContent = "";
        modalEditar.showModal();
        return;
    }

    const btnEliminar = e.target.closest(".btn-eliminar");
    if (btnEliminar) {
        eliminarCarro(btnEliminar.dataset.id);
    }
});

btnCancelarEditar.addEventListener("click", () => {
    modalEditar.close();
    idVehiculoEditando = null;
});

// Barra de búsqueda con retraso de 300 ms
let temporizador;
inputBusqueda.addEventListener("input", (e) => {
    clearTimeout(temporizador);
    const texto = e.target.value.trim();

    temporizador = setTimeout(() => {
        if (!texto) {
            cargarCarros();
        } else {
            buscarCarros(texto);
        }
    }, 300);
});

// Carga inicial
document.addEventListener("DOMContentLoaded", cargarCarros);