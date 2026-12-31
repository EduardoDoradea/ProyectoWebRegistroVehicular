import { pool } from "../configSQL.js";

export const registrarMantenimiento = async (datos) => {
    const { placa, tipoMantenimiento, fechaRealizado, descripcion, gasto, kilometraje } = datos;
    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [vehiculos] = await conn.query(
            "SELECT idVehiculo FROM Vehiculo WHERE placa = ? LIMIT 1;",
            [placa]
        );

        if (vehiculos.length === 0) {
            throw new Error("No existe un vehículo con esa placa.");
        }
        const idVehiculo = vehiculos[0].idVehiculo;

        const [tipos] = await conn.query(
            "SELECT idTipoMantenimiento FROM TipoMantenimiento WHERE nombre = ? LIMIT 1;",
            [tipoMantenimiento]
        );

        let idTipoMantenimiento;
        if (tipos.length > 0) {
            idTipoMantenimiento = tipos[0].idTipoMantenimiento;
        } else {
            const [nuevoTipo] = await conn.query(
                "INSERT INTO TipoMantenimiento (nombre) VALUES (?);",
                [tipoMantenimiento]
            );
            idTipoMantenimiento = nuevoTipo.insertId;
        }

        const [resultado] = await conn.query(
            `INSERT INTO Mantenimiento (
                FKidVehiculo, FKidTipoMantenimiento, fechaRealizado, descripcion, gasto, kilometraje
            ) VALUES (?, ?, ?, ?, ?, ?);`,
            [idVehiculo, idTipoMantenimiento, fechaRealizado, descripcion, gasto, kilometraje]
        );

        await conn.commit();

        return {
            idMantenimiento: resultado.insertId,
            FKidVehiculo: idVehiculo,
            FKidTipoMantenimiento: idTipoMantenimiento,
            ...datos,
        };
    } catch (error) {
        await conn.rollback();
        console.error("Error al registrar mantenimiento:", error.message);
        throw error;
    } finally {
        conn.release();
    }
};

// BUSCAR MANTENIMIENTOS POR MARCA, MODELO, PLACA O PROPIETARIO
export const busquedaMantenimientos = async (busqueda) => {
    try {
        const termino = `%${busqueda}%`;

        const query = `
        SELECT 
            m.idMantenimiento,
            m.fechaRealizado,
            m.descripcion,
            m.gasto,
            m.kilometraje,
            t.idTipoMantenimiento,
            t.nombre AS tipoMantenimiento,
            v.idVehiculo,
            v.marca,
            v.modelo,
            v.placa,
            v.propietario
        FROM Mantenimiento AS m
        INNER JOIN Vehiculo AS v ON m.FKidVehiculo = v.idVehiculo
        INNER JOIN TipoMantenimiento AS t ON m.FKidTipoMantenimiento = t.idTipoMantenimiento
        WHERE v.marca LIKE ?
        OR v.modelo LIKE ?
        OR v.placa LIKE ?
        OR v.propietario LIKE ?
        ORDER BY m.fechaRealizado DESC, m.idMantenimiento DESC;
        `;

        const values = [termino, termino, termino, termino];
        const [rows] = await pool.query(query, values);

        return rows;
    } catch (error) {
        console.error("Error en búsqueda de mantenimientos en la base de datos:", error.message);
        throw error;
    }
};
