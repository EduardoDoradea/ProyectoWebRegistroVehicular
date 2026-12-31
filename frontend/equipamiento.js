const API_URL = "/api/equip";

const listaEl = document.getElementById("listaEquipamiento");
const inputBusqueda = document.getElementById("buscar");
const vacioEl = document.getElementById("vacio");

// Contar cuántos de los 5 checkboxes están marcados
function contarCompletos(carro) {
    const items = [
        carro.gatoHidraulico,
        carro.conos,
        carro.extintor,
        carro.llantaRepuesto,
        carro.llavecruz,
    ];
    return items.filter(Boolean).length;
}

// Pintar las tarjetas de equipamiento
function renderizarEquipamiento(carros) {
    listaEl.innerHTML = "";

    if (!carros || carros.length === 0) {
        if (vacioEl) vacioEl.style.display = "block";
        return;
    }

    if (vacioEl) vacioEl.style.display = "none";

    carros.forEach((carro) => {
        const completos = contarCompletos(carro);
        const card = document.createElement("article");
        card.className = "vehiculo";
        card.dataset.id = carro.idVehiculo;

        card.innerHTML = `
            <div class="vehiculo-titulo">
                <h2>${carro.marca} ${carro.modelo}</h2>
                <span class="placa">${carro.placa}</span>
            </div>

            <div class="equipo-grid">
                <label class="equipo-item">
                    <input type="checkbox" name="gatoHidraulico" ${carro.gatoHidraulico ? "checked" : ""}>
                    <span>Gato hidráulico</span>
                </label>
                <label class="equipo-item">
                    <input type="checkbox" name="conos" ${carro.conos ? "checked" : ""}>
                    <span>Conos</span>
                </label>
                <label class="equipo-item">
                    <input type="checkbox" name="extintor" ${carro.extintor ? "checked" : ""}>
                    <span>Extintor</span>
                </label>
                <label class="equipo-item">
                    <input type="checkbox" name="llantaRepuesto" ${carro.llantaRepuesto ? "checked" : ""}>
                    <span>Llanta de repuesto</span>
                </label>
                <label class="equipo-item">
                    <input type="checkbox" name="llavecruz" ${carro.llavecruz ? "checked" : ""}>
                    <span>Llave cruz</span>
                </label>
            </div>

            <div class="vehiculo-pie">
                <p class="fecha contador">${completos} de 5 elementos completos</p>
                <div class="acciones-tarjeta">
                    <button type="button" class="btn-mini btn-guardar">Guardar cambios</button>
                </div>
            </div>
        `;

        listaEl.appendChild(card);
    });
}

// 1. GET /api/equip/equipamiento
async function cargarEquipamiento() {
    try {
        const res = await fetch(`${API_URL}/equipamiento`);
        const data = await res.json();

        if (!res.ok) {
            alert(data.error || "Error al cargar el equipamiento.");
            return;
        }

        const carros = Array.isArray(data) ? data : (data.carros || []);
        renderizarEquipamiento(carros);
    } catch (error) {
        console.error("Error de conexión al cargar equipamiento:", error);
    }
}

// 2. POST /api/equip/busquedaEquip
async function buscarEquipamiento(texto) {
    try {
        const res = await fetch(`${API_URL}/busquedaEquip`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ termino: texto }),
        });

        const data = await res.json();

        if (!res.ok) {
            renderizarEquipamiento([]);
            return;
        }

        const carros = Array.isArray(data) ? data : (data.carros || []);
        renderizarEquipamiento(carros);
    } catch (error) {
        console.error("Error al buscar equipamiento:", error);
    }
}

// 3. PUT /api/equip/actualizarEquip/:FKidVehiculo
async function guardarEquipamiento(card) {
    const idVehiculo = card.dataset.id;

    const payload = {
        gatoHidraulico: card.querySelector('input[name="gatoHidraulico"]').checked,
        conos: card.querySelector('input[name="conos"]').checked,
        extintor: card.querySelector('input[name="extintor"]').checked,
        llantaRepuesto: card.querySelector('input[name="llantaRepuesto"]').checked,
        llavecruz: card.querySelector('input[name="llavecruz"]').checked,
    };

    try {
        const res = await fetch(`${API_URL}/actualizarEquip/${idVehiculo}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.error || "No se pudo actualizar el equipamiento.");
            return;
        }

        alert(data.mensaje || "Equipamiento actualizado con éxito.");
    } catch (error) {
        console.error("Error al guardar equipamiento:", error);
        alert("No se pudo conectar con el servidor.");
    }
}

// ==========================================
// EVENTOS
// ==========================================

// Actualizar el contador en tiempo real al marcar/desmarcar
listaEl.addEventListener("change", (e) => {
    if (!e.target.matches('input[type="checkbox"]')) return;

    const card = e.target.closest(".vehiculo");
    const marcados = card.querySelectorAll('input[type="checkbox"]:checked').length;
    card.querySelector(".contador").textContent = `${marcados} de 5 elementos completos`;
});

// Guardar cambios de la tarjeta seleccionada
listaEl.addEventListener("click", (e) => {
    const btnGuardar = e.target.closest(".btn-guardar");
    if (!btnGuardar) return;

    const card = btnGuardar.closest(".vehiculo");
    guardarEquipamiento(card);
});

// Barra de búsqueda con retraso de 300 ms
let temporizador;
inputBusqueda.addEventListener("input", (e) => {
    clearTimeout(temporizador);
    const texto = e.target.value.trim();

    temporizador = setTimeout(() => {
        if (!texto) {
            cargarEquipamiento();
        } else {
            buscarEquipamiento(texto);
        }
    }, 300);
});

// Carga inicial
document.addEventListener("DOMContentLoaded", cargarEquipamiento);