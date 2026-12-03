
import { Router } from "express"

import {
    verifyHead,
    verifySupervisor
} from "../user/user.middleware.js"

import * as authorityController from "./authority.controller.js"
import { getAuthorityTasks } from "../task/task.controller.js"

const router = Router()

router.post("/", verifyHead, authorityController.createAuthority)
router.get("/", verifyHead, authorityController.getAuthorities)

router.get("/performance", verifyHead, authorityController.getAuthorityWisePerformance)

router.get("/:id/tasks", verifyHead, getAuthorityTasks)

router.get("/:id", verifyHead, authorityController.getAuthorityById)
router.patch("/:id", verifyHead, authorityController.updateAuthority)
router.post("/:id/supervisor", verifyHead, authorityController.assignSupervisor)
router.patch("/:id/supervisor", verifyHead, authorityController.updatePendingSupervisor)
router.delete("/:id/supervisor", verifyHead, authorityController.removeSupervisor)

router.get("/supervisor/dashboard/stats", verifySupervisor, authorityController.getSupervisorDashboardStats)
export default router
