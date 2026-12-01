import { Router } from "express"
import { verifyAdmin } from "./user.middleware.js"
import { getAdmin, adminLogin, adminLogout } from "./user.controller.js"

const router = Router()

router.get("/admin/me", verifyAdmin, getAdmin)
router.post("/admin/login", adminLogin)
router.post("/admin/logout", verifyAdmin, adminLogout)

export default router
