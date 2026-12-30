import { Router } from "express";
import * as controladorVehiculo from "../controllers/controlVehiculo.js";

const router = Router();

router.get('/carros', controladorVehiculo.getCarros);
router.get('/busquedaCarros', controladorVehiculo.getBusqueda);
router.post('/registro', controladorVehiculo.postCarro);
router.put('/actualizarPropietario/:idVehiculo', controladorVehiculo.putPropietario);
router.delete('/eliminar/:idVehiculo', controladorVehiculo.deleteVehiculo);

export default router;