import { Router } from "express"
import { verifyAdmin } from "./user.middleware.js"
import { getAdmin, adminLogin, adminLogout, getDashboardStats } from "./user.controller.js"

const router = Router()

router.get("/admin/me", verifyAdmin, getAdmin)
router.post("/admin/login", adminLogin)
router.post("/admin/logout", verifyAdmin, adminLogout)

router.get("/admin/dashboard/stats", verifyAdmin, getDashboardStats)

export default router
