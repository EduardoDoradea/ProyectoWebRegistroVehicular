import { pool } from "../configSQL.js";

//REGISTRO DE UN CARRO
export const registroCarros = async (vehiculo) => {
    try {
        const query = `
    INSERT INTO Vehiculo (
        anio, marca, modelo, color, placa, 
        noVin, noChasis, noMotor, propietario
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
    `;

        const values = [
            vehiculo.anio,
            vehiculo.marca,
            vehiculo.modelo,
            vehiculo.color,
            vehiculo.placa,
            vehiculo.noVin,
            vehiculo.noChasis,
            vehiculo.noMotor,
            vehiculo.propietario,
        ];

        const [resultado] = await pool.query(query, values);

        return {
            idVehiculo: resultado.insertId,
            ...vehiculo,
        };
    } catch (error) {
        console.error("Error en registrar vehículo en la base de datos:", error.message);
        throw error;
    }
};

//MOSTRAR TODOS LOS CARROS
export const mostrarCarros = async () => {
    try {
        const query = `
        SELECT 
        idVehiculo,
        anio, 
        marca, 
        modelo, 
        color, 
        placa, 
        noVin,
        noChasis,
        noMotor, 
        propietario,
        fechaRegistro 
        FROM
        Vehiculo
        `;
        const resultado = await pool.query(query);

        return resultado[0];

    } catch (error) {
        console.error("Error en mostrar carros en la base de datos:", error);
        throw error;
    }
};

// BUSCAR CARROS POR PROPIETARIO, PLACA, MODELO O MARCA
export const busquedaVehiculos = async (busqueda) => {
    try {
        const termino = `%${busqueda}%`;

        const query = `
    SELECT 
        idVehiculo,
        anio, 
        marca, 
        modelo, 
        color, 
        placa, 
        noVin,
        noChasis,
        noMotor, 
        propietario,
        fechaRegistro 
    FROM Vehiculo
    WHERE marca LIKE ? 
        OR modelo LIKE ? 
        OR placa LIKE ? 
        OR propietario LIKE ?
    ORDER BY fechaRegistro DESC;
    `;

        const values = [termino, termino, termino, termino];
        const [rows] = await pool.query(query, values);

        return rows;
    } catch (error) {
        console.error("Error en busqueda en la base de datos:", error.message);
        throw error;
    }
};

// ACTUALIZAR PROPIETARIO
export const actualizarPropietario = async (datosCarro) => {
    try {
        const { idVehiculo, propietario } = datosCarro;

        const query = `
        UPDATE Vehiculo
        SET propietario = ?
        WHERE idVehiculo = ?;
        `;

        const values = [propietario, idVehiculo];
        const [resultado] = await pool.query(query, values);

        return resultado.affectedRows;

    } catch (error) {
        console.error("Error en actualizar propietario del carro en la base de datos:", error.message);
        throw error;
    }
};

// ELIMINAR UN CARRO
export const eliminarVehiculo = async (idVehiculo) => {
    try {

        const query = `DELETE FROM Vehiculo 
        WHERE idVehiculo = ?
        `;

        const values = [idVehiculo];
        const [resultado] = await pool.query(query, values);

        return resultado.affectedRows;

    } catch (error) {
        console.error("Error en eliminar el carro en la base de datos:", error.message);
        throw error;
    }
}