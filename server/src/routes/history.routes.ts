import { Router } from "express";
import { addToHistory, clearHistory, getUserHistory } from "../controllers/history.controllers";

const router=Router()

router.route('/add/:stationId').post(addToHistory)
router.route('/all').get(getUserHistory)
router.route('/clear').delete(clearHistory)

export default router