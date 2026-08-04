import { Router } from "express";
import { addToFavorite, getFavorites, removeFromFavorite, syncStationsFav } from "../controllers/favorite.controllers.js";
import { auth } from "../middleware.js";

const router=Router()

router.use(auth)

router.route('/add/:stationId').post(addToFavorite)
router.route('/remove/:stationId').delete(removeFromFavorite)
router.route('/all').get(getFavorites)
router.route('/sync-fav').post(syncStationsFav)

export default router