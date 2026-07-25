import { Router } from "express";
import { addToFavorite, getFavorites, removeFromFavorite } from "../controllers/favorite.controllers";

const router=Router()

router.route('/add/:stationId').post(addToFavorite)
router.route('/remove/:stationId').delete(removeFromFavorite)
router.route('/all').get(getFavorites)

export default router