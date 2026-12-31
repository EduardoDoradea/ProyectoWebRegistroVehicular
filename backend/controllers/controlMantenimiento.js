import * as DaoMantenimiento from "../database/DAOs/DaoMantenimiento.js";

export const postMantenimiento = async (req, res) => {
    try {
        const {
            placa,
            tipoMantenimiento,
            fechaRealizado,
            descripcion,
            gasto,
            kilometraje,
        } = req.body || {};

        // 1. Validar campos obligatorios
        if (
            !placa || !String(placa).trim() ||
            !tipoMantenimiento || !String(tipoMantenimiento).trim() ||
            !descripcion || !String(descripcion).trim()
        ) {
            return res.status(400).json({
                error: "La placa, el tipo de mantenimiento y la descripción son obligatorios.",
            });
        }

        // 2. Validar campos opcionales numéricos si vienen en el body
        const gastoNum = (gasto !== undefined && gasto !== null && gasto !== "") ? Number(gasto) : null;
        if (gastoNum !== null && (Number.isNaN(gastoNum) || gastoNum < 0)) {
            return res.status(400).json({ error: "El gasto debe ser un número válido mayor o igual a 0." });
        }

        const kmNum = (kilometraje !== undefined && kilometraje !== null && kilometraje !== "") ? Number(kilometraje) : null;
        if (kmNum !== null && (!Number.isInteger(kmNum) || kmNum < 0)) {
            return res.status(400).json({ error: "El kilometraje debe ser un número entero válido." });
        }

        // 3. Armar el objeto limpio para el DAO
        const datosMantenimiento = {
            placa: String(placa).trim(),
            tipoMantenimiento: String(tipoMantenimiento).trim(),
            fechaRealizado: fechaRealizado || null,
            descripcion: String(descripcion).trim(),
            gasto: gastoNum,
            kilometraje: kmNum,
        };

        const mantenimiento = await DaoMantenimiento.registrarMantenimiento(datosMantenimiento);

        return res.status(201).json({
            mensaje: "Mantenimiento registrado con éxito.",
            mantenimiento,
        });
    } catch (error) {
        if (error.message === "No existe un vehículo con esa placa.") {
            return res.status(404).json({ error: error.message });
        }

        console.error("Error al registrar mantenimiento en el controlador:", error.message);
        return res.status(500).json({ error: "No se pudo registrar el mantenimiento." });
    }
};


export const postBusquedaMantenimientos = async (req, res) => {
    try {
        const { termino } = req.body || {};

        const mantenimientos = await DaoMantenimiento.busquedaMantenimientos(String(termino || "").trim());

        return res.status(200).json({
            mensaje: "Mantenimientos encontrados exitosamente.",
            mantenimientos,
        });
    } catch (error) {
        console.error("Error al buscar mantenimientos en el controlador:", error.message);
        return res.status(500).json({ error: "No se pudieron encontrar los mantenimientos." });
    }
};