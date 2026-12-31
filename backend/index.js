import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import rutaVehiculo from './routes/rutaVehiculo.js';
import rutaEquip from './routes/rutaEquipamiento.js';
import rutaManteni from './routes/rutaMantenimiento.js';

const app = express();
const PORT = process.env.DB_PORT || 4000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendPath = path.join(__dirname, "..", "Frontend");

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sirve tu CSS, JS y los demás archivos HTML de la carpeta Frontend
app.use(express.static(frontendPath));

app.use('/api/vehiculo', rutaVehiculo);
app.use('/api/equip', rutaEquip);
app.use("/api/manteni", rutaManteni);

app.get("/", (req, res) => {
    res.sendFile(path.join(frontendPath, "homePage.html"));
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});