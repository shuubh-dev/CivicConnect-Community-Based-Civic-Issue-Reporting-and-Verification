
import { Router } from "express"

import { verifyHead } from "../user/user.middleware.js"
import { getOrganisationComplaintStats, getAllOrganisationComplaints, getOrganisationComplaintById } from "./complaint.controller.js" 

const router = Router()

router.get("/stats", verifyHead, getOrganisationComplaintStats)
router.get("/", verifyHead, getAllOrganisationComplaints)
router.get("/:id", verifyHead, getOrganisationComplaintById)

export default router
