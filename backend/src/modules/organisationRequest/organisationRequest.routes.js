import { Router } from "express"
import { verifyAdmin } from "../user/user.middleware.js"
import { getAllRequests } from "./organisationRequest.controller.js"
import { getAllRequests, getRequestById, rejectRequest } from "./organisationRequest.controller.js"

const router = Router()

router.get("/", verifyAdmin, getAllRequests)
router.get("/:id", verifyAdmin, getRequestById)
router.patch("/:id/reject", verifyAdmin, rejectRequest)
export default router
