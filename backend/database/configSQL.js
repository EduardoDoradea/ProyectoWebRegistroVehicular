import "dotenv/config";
import mysql from "mysql2/promise";

export const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 4000,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE || "registro_autos",
    ssl: {
        minVersion: "TLSv1.2",
        rejectUnauthorized: true,
    },
    waitForConnections: true,
    connectionLimit: 10,
});