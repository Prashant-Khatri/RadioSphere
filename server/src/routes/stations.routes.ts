import { Router } from "express";
import { getNearbyStations, getStationsByCountryName } from "../controllers/station.controllers.js";

const router=Router()

router.route('/nearby').get(getNearbyStations)
router.route('/country/:countryName').get(getStationsByCountryName)

export default router