import { Router } from "express";
import { addToFavorite, getFavorites, removeFromFavorite } from "../controllers/favorite.controllers";
import { auth } from "../middleware";

const router=Router()

router.use(auth)

router.route('/add/:stationId').post(addToFavorite)
router.route('/remove/:stationId').delete(removeFromFavorite)
router.route('/all').get(getFavorites)

export default router