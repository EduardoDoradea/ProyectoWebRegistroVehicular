import { Router } from "express";
import * as controladorMantenimiento from "../controllers/controlMantenimiento.js";

const router = Router();

router.post("/registro", controladorMantenimiento.postMantenimiento);
router.post("/busqueda", controladorMantenimiento.postBusquedaMantenimientos);

export default router;