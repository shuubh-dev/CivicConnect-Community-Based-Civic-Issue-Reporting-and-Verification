
import { Router } from "express"
import { verifySupervisor } from "../user/user.middleware.js"
import * as authorityController from "./authority.controller.js"

const router = Router()

router.get(
    "/dashboard/stats",
    verifySupervisor,
    authorityController.getSupervisorDashboardStats
)

export default router
