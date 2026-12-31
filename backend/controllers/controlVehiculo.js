import * as DaoVehiculo from "../database/DAOs/DaoVehiculo.js";

export const postCarro = async (req, res) => {
    try {
        const { anio, marca, modelo, color, placa, noVin, noChasis, noMotor, propietario } = req.body;

        if (
            !anio ||
            !marca?.trim() ||
            !modelo?.trim() ||
            !color?.trim() ||
            !placa?.trim() ||
            !noVin?.trim() ||
            !noChasis?.trim() ||
            !noMotor?.trim() ||
            !propietario?.trim()
        ) {
            return res.status(400).json({ error: "Todos los campos son obligatorios." });
        }

        const registroCarro = {
            anio,
            marca: marca.trim(),
            modelo: modelo.trim(),
            color: color.trim(),
            placa: placa.trim().toUpperCase(),
            noVin: noVin.trim(),
            noChasis: noChasis.trim(),
            noMotor: noMotor.trim(),
            propietario: propietario.trim()
        };

        const carroInsertado = await DaoVehiculo.registroCarros(registroCarro);

        res.status(201).json({
            mensaje: "Carro registrado exitosamente.",
            carroInsertado,
        });
    } catch (error) {
        console.error("Error en insertar carro:", error.message);
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({ error: "Ya existe un vehículo con esa placa o VIN." });
        }
        res.status(500).json({ error: "No se pudo procesar el carro." });
    }
};

export const postBusqueda = async (req, res) => {
    try {
        const { termino } = req.body;

        const carros = await DaoVehiculo.busquedaVehiculos(termino);
        res.status(200).json({
            mensaje: "Carros encontrados exitosamente.",
            carros,
        });
    } catch (error) {
        console.error("Error en encontrar carros en el controlador:", error.message);
        res.status(500).json({ error: "No se pudo encontrar los carros." });
    }
};

export const getCarros = async (req, res) => {
    try {

        const carros = await DaoVehiculo.mostrarCarros();
        res.status(200).json({
            mensaje: "Carros encontrados exitosamente.",
            carros,
        });
    } catch (error) {
        console.error("Error en encontrar carros en el controlador:", error.message);
        res.status(500).json({ error: "No se pudo encontrar los carros." });
    }
};

export const putPropietario = async (req, res) => {
    try {

        const { idVehiculo } = req.params;
        if (!/^[1-9]\d*$/.test(String(idVehiculo || ""))) {
            return res.status(400).json({ error: "Datos inválidos del parametro." });
        }

        const { propietario } = req.body || {};
        if (typeof propietario !== "string") {
            return res.status(400).json({ error: "Datos inválidos." });
        }

        const actualizarPropie = { propietario, idVehiculo };

        const carroActualizado = await DaoVehiculo.actualizarPropietario(actualizarPropie);

        if (!carroActualizado) {
            return res.status(404).json({ error: "Carro no encontrado." });
        }

        res.status(200).json({
            mensaje: "Carro actualizado con exito.",
            carro: carroActualizado
        });

    } catch (error) {
        console.error("Error en actualizar el propietario del carro:", error.message);
        res.status(500).json({ error: "No se pudo procesar el carro." });
    }
};

export const deleteVehiculo = async (req, res) => {
    try {
        const { idVehiculo } = req.params;
        if (!/^[1-9]\d*$/.test(String(idVehiculo || ""))) {
            return res.status(400).json({ error: "Datos inválidos del parámetro." });
        }

        const filasEliminadas = await DaoVehiculo.eliminarVehiculo(Number(idVehiculo));

        if (!filasEliminadas) {
            return res.status(404).json({ error: "Carro no encontrado." });
        }

        res.status(200).json({
            mensaje: "Carro eliminado con éxito.",
            idVehiculo: Number(idVehiculo),
        });
    } catch (error) {
        console.error("Error en eliminar el carro:", error.message);

        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                error: "No se puede eliminar un vehículo con mantenimientos o equipamiento asociado.",
            });
        }

        res.status(500).json({ error: "No se pudo procesar el carro." });
    }
};