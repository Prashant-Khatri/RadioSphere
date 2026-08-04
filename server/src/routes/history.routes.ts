import { Router } from "express";
import { addToHistory, clearHistory, getUserHistory } from "../controllers/history.controllers.js";
import { auth } from "../middleware.js";

const router=Router()

router.use(auth)

router.route('/add/:stationId').post(addToHistory)
router.route('/all').get(getUserHistory)
router.route('/clear').delete(clearHistory)

export default router