import { Router } from "express";
import { auth } from "../middleware.js";
import { cancelRecording, sendRecording, startRecording } from "../controllers/aicontext.controllers.js";

const router=Router()

router.use(auth)

router.route('/start').post(startRecording)
router.route('/cancel').post(cancelRecording)
router.route('/send').post(sendRecording)

export default router