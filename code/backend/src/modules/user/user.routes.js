import { Router } from "express"
import {
    verifyAdmin,
    verifyHead,
    verifySupervisor
} from "./user.middleware.js"

import * as userController from "./user.controller.js"

const router = Router()

router.post("/admin/login", userController.adminLogin)
router.get("/admin/me", verifyAdmin, userController.getAdmin)
router.post("/admin/logout", verifyAdmin, userController.adminLogout)

router.get("/admin/dashboard/stats", verifyAdmin, userController.getDashboardStats)
router.get("/admin/organisations", verifyAdmin, userController.getAllOrganisations)
router.get("/admin/organisations/:id", verifyAdmin, userController.getOrganisationById)
router.patch("/admin/organisations/:id/status", verifyAdmin, userController.updateOrganisationStatus)
router.get("/admin/revenue/stats", verifyAdmin, userController.getRevenueStats)
router.get("/admin/revenue/transactions", verifyAdmin, userController.getRevenueTransactions)

router.post("/head/register", userController.registerHead)
router.post("/head/login", userController.headLogin)
router.get("/head/me", verifyHead, userController.getHead)
router.post("/head/logout", verifyHead, userController.headLogout)
router.post("/head/verify-details", userController.verifyHeadDetails)
router.get("/head/dashboard/stats", verifyHead, userController.getHeadDashboardStats)

router.post("/supervisor/verify-invitation", userController.verifySupervisorInvitation)
router.post("/supervisor/register", userController.registerSupervisor)
router.post("/supervisor/login", userController.supervisorLogin)
router.get("/supervisor/me", verifySupervisor, userController.getSupervisor)
router.post("/supervisor/logout", verifySupervisor, userController.supervisorLogout)

export default router