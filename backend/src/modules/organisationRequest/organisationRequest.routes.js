import { Router } from "express"
import { verifyAdmin } from "../user/user.middleware.js"
import { getAllRequests, getRequestById, rejectRequest, acceptRequest, submitRequest } from "./organisationRequest.controller.js"

const router = Router()

router.post("/", submitRequest)
router.get("/", verifyAdmin, getAllRequests)
router.get("/:id", verifyAdmin, getRequestById)
router.patch("/:id/reject", verifyAdmin, rejectRequest)
router.patch("/:id/accept", verifyAdmin, acceptRequest)

export default router
