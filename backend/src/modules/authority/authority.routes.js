import { Router } from "express"
import { verifyHead } from "../user/user.middleware.js"
import * as authorityController from "./authority.controller.js"

const router = Router()

router.post("/", verifyHead, authorityController.createAuthority)
router.get("/", verifyHead, authorityController.getAuthorities)
router.get("/:id", verifyHead, authorityController.getAuthorityById)
router.patch("/:id", verifyHead, authorityController.updateAuthority)
router.post("/:id/supervisor", verifyHead, authorityController.assignSupervisor)

export default router   