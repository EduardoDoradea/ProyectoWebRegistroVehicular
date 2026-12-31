const API_URL = "/api/vehiculo";

const modal = document.getElementById("modal");
const btnNuevo = document.getElementById("btnNuevo");
const btnCancelar = document.getElementById("btnCancelar");
const form = document.getElementById("formulario");
const errorEl = document.getElementById("error");

// Abrir y cerrar el modal
btnNuevo.addEventListener("click", () => {
    errorEl.textContent = "";
    form.reset();
    modal.showModal();
});

btnCancelar.addEventListener("click", () => {
    modal.close();
});

// Registrar vehículo (POST)
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorEl.textContent = "";

    const datos = new FormData(form);
    const nuevoCarro = {
        anio: Number(datos.get("anio")),
        marca: String(datos.get("marca") || "").trim(),
        modelo: String(datos.get("modelo") || "").trim(),
        color: String(datos.get("color") || "").trim(),
        placa: String(datos.get("placa") || "").trim(),
        noVin: String(datos.get("vin") || "").trim(),
        noChasis: String(datos.get("chasis") || "").trim(),
        noMotor: String(datos.get("motor") || "").trim(),
        propietario: String(datos.get("propietario") || "").trim(),
    };

    try {
        const res = await fetch(`${API_URL}/registro`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(nuevoCarro),
        });

        const data = await res.json();

        if (!res.ok) {
            errorEl.textContent = data.error || "Error al registrar el vehículo.";
            return;
        }

        modal.close();
        form.reset();
        alert("Auto insertado con éxito.");
        window.location.href = "homePage.html";
    } catch (error) {
        console.error("Error de conexión:", error);
        errorEl.textContent = "No se pudo conectar con el servidor.";
    }
});