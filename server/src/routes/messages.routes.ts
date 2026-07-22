import { Router } from "express";
import { getMessages } from "../controllers/messages.controllers";

const router=Router()

router.route('/messages/:stationId').get(getMessages)

export default router