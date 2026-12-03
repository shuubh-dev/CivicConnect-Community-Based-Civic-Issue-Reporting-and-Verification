
import { Router } from "express"

import { verifyHead } from "../user/user.middleware.js"
import { getAllOrganisationTasks, getOrganisationTaskStats} from "./task.controller.js"

const router = Router()

router.get("/", verifyHead, getAllOrganisationTasks)
router.get("/stats", verifyHead, getOrganisationTaskStats)

export default router
