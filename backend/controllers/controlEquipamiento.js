import * as DaoEquipamiento from "../database/DAOs/DaoEquipamiento.js";

export const getCarros = async (req, res) => {
    try {

        const carros = await DaoEquipamiento.mostrarEquipamientos();
        res.status(200).json({
            mensaje: "Equipamiento de carros encontrados exitosamente.",
            carros,
        });
    } catch (error) {
        console.error("Error en encontrar equipamientos de los carros en el controlador:", error.message);
        res.status(500).json({ error: "No se pudo encontrar los carros." });
    }
};

export const postBusqueda = async (req, res) => {
    try {
        const { termino } = req.body;

        const carros = await DaoEquipamiento.busquedaCarros(termino);
        res.status(200).json({
            mensaje: "Equipamiento para carros encontrados exitosamente.",
            carros,
        });
    } catch (error) {
        console.error("Error en encontrar equipamiento para carros en el controlador:", error.message);
        res.status(500).json({ error: "No se pudo encontrar los carros." });
    }
};

export const putPropietario = async (req, res) => {
    try {

        const { FKidVehiculo } = req.params;
        if (!/^[1-9]\d*$/.test(String(FKidVehiculo || ""))) {
            return res.status(400).json({ error: "Datos inválidos del parametro." });
        }

        const { gatoHidraulico, conos, extintor, llantaRepuesto, llavecruz } = req.body || {};
        if (typeof gatoHidraulico !== "boolean" || typeof conos !== "boolean" || typeof extintor !== "boolean"||
            typeof llantaRepuesto !== "boolean" ||typeof llavecruz !== "boolean") {
            return res.status(400).json({ error: "Datos inválidos." });
        }

        const actualizarCampos = { gatoHidraulico, conos, extintor, llantaRepuesto, llavecruz, FKidVehiculo };

        const equipamientoActualizado = await DaoEquipamiento.actualizarEquipamiento(actualizarCampos);

        if (!equipamientoActualizado) {
            return res.status(404).json({ error: "Equipamiento no encontrado." });
        }

        res.status(200).json({
            mensaje: " Equipamiento de carro actualizado con exito.",
            carro: equipamientoActualizado
        });

    } catch (error) {
        console.error("Error en actualizar el equipamiento del carro:", error.message);
        res.status(500).json({ error: "No se pudo procesar el carro." });
    }
};
