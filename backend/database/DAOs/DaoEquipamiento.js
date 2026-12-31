import { pool } from "../configSQL.js";

//MOSTRAR TODOS LOS CARROS
export const mostrarEquipamientos = async () => {
    try {
        const query = `
        SELECT 
            v.idVehiculo, v.marca, v.modelo, v.placa,
            e.gatoHidraulico, e.conos, e.extintor, e.llantaRepuesto, e.llavecruz
        FROM Vehiculo v
        LEFT JOIN Equipamiento e ON v.idVehiculo = e.FKidVehiculo
        ORDER BY v.fechaRegistro DESC;
        `;
        const resultado = await pool.query(query);

        return resultado[0];

    } catch (error) {
        console.error("Error en mostrar el equipamiento en la base de datos:", error);
        throw error;
    }
};

// BUSCAR CARROS POR PROPIETARIO, PLACA, MODELO O MARCA
export const busquedaCarros = async (busqueda) => {
    try {
        const termino = `%${busqueda}%`;

        const query = `
    SELECT 
        v.idVehiculo, v.marca, v.modelo, v.placa,
        e.gatoHidraulico, e.conos, e.extintor, e.llantaRepuesto, e.llavecruz
    FROM Vehiculo AS v
    LEFT JOIN Equipamiento AS e ON v.idVehiculo = e.FKidVehiculo
    WHERE v.marca LIKE ? 
        OR v.modelo LIKE ? 
        OR v.placa LIKE ? 
        OR v.propietario LIKE ?
    ORDER BY v.fechaRegistro DESC;
    `;

        const values = [termino, termino, termino, termino];
        const [rows] = await pool.query(query, values);

        return rows;
    } catch (error) {
        console.error("Error en busqueda en la base de datos:", error.message);
        throw error;
    }
};

// ACTUALIZAR CAMPOS
export const actualizarEquipamiento = async (datosEquipamiento) => {
    try {
        const { gatoHidraulico, conos, extintor, llantaRepuesto, llavecruz, FKidVehiculo } = datosEquipamiento;

        const query = `
        INSERT INTO Equipamiento (FKidVehiculo, gatoHidraulico, conos, extintor, llantaRepuesto, llaveCruz)
        VALUES (?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            gatoHidraulico = VALUES(gatoHidraulico),
            conos = VALUES(conos),
            extintor = VALUES(extintor),
            llantaRepuesto = VALUES(llantaRepuesto),
            llaveCruz = VALUES(llaveCruz);
        `;

        const values = [FKidVehiculo, gatoHidraulico, conos, extintor, llantaRepuesto, llavecruz];
        const [resultado] = await pool.query(query, values);

        return resultado.affectedRows;
    } catch (error) {
        console.error("Error en actualizar el equipamiento del carro en la base de datos:", error.message);
        throw error;
    }
};