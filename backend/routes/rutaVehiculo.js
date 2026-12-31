import { Router } from "express";
import * as controladorVehiculo from "../controllers/controlVehiculo.js";

const router = Router();

router.get('/carros', controladorVehiculo.getCarros);
router.post('/busquedaCarros', controladorVehiculo.postBusqueda);
router.post('/registro', controladorVehiculo.postCarro);
router.put('/actualizarPropietario/:idVehiculo', controladorVehiculo.putPropietario);
router.delete('/eliminar/:idVehiculo', controladorVehiculo.deleteVehiculo);

export default router;