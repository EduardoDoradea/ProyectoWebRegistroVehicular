import "dotenv/config";
import express from "express";
import cors from "cors";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import rutaVehiculo from "./routes/rutaVehiculo.js";
import rutaEquip from "./routes/rutaEquipamiento.js";
import rutaManteni from "./routes/rutaMantenimiento.js";

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendPath = path.join(__dirname, "..", "frontend");

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de Basic Auth
const authBasica = (req, res, next) => {
    const usuarioValido = process.env.APP_USER;
    const passValido = process.env.APP_PASS;

    if (!usuarioValido || !passValido) {
        return res.status(500).send("Error de configuración de autenticación.");
    }

    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Basic ")) {
        res.setHeader("WWW-Authenticate", 'Basic realm="Agenda de Carros"');
        return res.status(401).send("Acceso restringido.");
    }

    const credenciales = Buffer.from(authHeader.slice(6), "base64").toString("utf8");
    const indiceSeparador = credenciales.indexOf(":");
    const usuario = credenciales.slice(0, indiceSeparador);
    const pass = credenciales.slice(indiceSeparador + 1);

    const userBuf = Buffer.from(usuario);
    const passBuf = Buffer.from(pass);
    const validUserBuf = Buffer.from(usuarioValido);
    const validPassBuf = Buffer.from(passValido);

    const userOk = userBuf.length === validUserBuf.length && crypto.timingSafeEqual(userBuf, validUserBuf);
    const passOk = passBuf.length === validPassBuf.length && crypto.timingSafeEqual(passBuf, validPassBuf);

    if (!userOk || !passOk) {
        res.setHeader("WWW-Authenticate", 'Basic realm="Agenda de Carros"');
        return res.status(401).send("Usuario o contraseña incorrectos.");
    }

    next();
};

// Protege tanto el Frontend como la API
app.use(authBasica);

// Sirve tu CSS, JS y los demás archivos HTML de la carpeta frontend
app.use(express.static(frontendPath));

app.use("/api/vehiculo", rutaVehiculo);
app.use("/api/equip", rutaEquip);
app.use("/api/manteni", rutaManteni);

app.get("/", (req, res) => {
    res.sendFile(path.join(frontendPath, "homePage.html"));
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});