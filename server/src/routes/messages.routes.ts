import { Router } from "express";
import { getMessages } from "../controllers/messages.controllers";

const router=Router()

router.route('/:stationId').get(getMessages)

export default router