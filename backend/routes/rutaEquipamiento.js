import { Router } from "express";
import * as controladorEquip from "../controllers/controlEquipamiento.js";

const router = Router();

router.get('/equipamiento', controladorEquip.getCarros);
router.put('/actualizarEquip/:FKidVehiculo', controladorEquip.putPropietario);
router.post('/busquedaEquip/', controladorEquip.postBusqueda);

export default router;