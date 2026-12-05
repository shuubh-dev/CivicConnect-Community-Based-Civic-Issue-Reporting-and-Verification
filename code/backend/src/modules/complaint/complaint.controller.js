
import mongoose from "mongoose"
import Complaint from "./complaint.model.js"

export const getOrganisationComplaintStats = async (req, res) => {
    try {
        const organisationId = req.user.organisation

        if (!organisationId || !mongoose.Types.ObjectId.isValid(String(organisationId))) {
            return res.status(400).json({
                success: false,
                message: "Invalid organisation information"
            })
        }

        const stats = await Complaint.aggregate([
            {
                $match: {
                    organisation: new mongoose.Types.ObjectId(String(organisationId))
                }
            },
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 }
                }
            }
        ])

        const complaintStats = {
            totalComplaints: 0,
            underValidation: 0,
            published: 0,
            forwarded: 0,
            awaitingVerification: 0,
            resolved: 0,
            rejected: 0,
            removed: 0
        }

        const statusMap = {
            under_validation: "underValidation",
            published: "published",
            forwarded: "forwarded",
            awaiting_verification: "awaitingVerification",
            resolved: "resolved",
            rejected: "rejected",
            removed: "removed"
        }

        for (const item of stats) {
            const key = statusMap[item._id]

            if (key) {
                complaintStats[key] = item.count
                complaintStats.totalComplaints += item.count
            }
        }

        return res.status(200).json({
            success: true,
            stats: complaintStats
        })

    } catch (error) {
        console.error("Organisation Complaint Stats Error:", error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch complaint statistics"
        })
    }
}

export const getAllOrganisationComplaints = async (req, res) => {
    try {
        const organisationId = req.user.organisation

        if (
            !organisationId ||
            !mongoose.Types.ObjectId.isValid(String(organisationId))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid organisation information"
            })
        }

        // Pagination
        const page = Math.max(1, parseInt(req.query.page) || 1)
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10))
        const skip = (page - 1) * limit

        // Base query: only this organisation's complaints
        const filter = {
            organisation: new mongoose.Types.ObjectId(String(organisationId))
        }

        // Status filter
        const allowedStatuses = [
            "under_validation",
            "rejected",
            "published",
            "forwarded",
            "awaiting_verification",
            "removed",
            "resolved"
        ]

        if (req.query.status) {
            if (!allowedStatuses.includes(req.query.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid complaint status"
                })
            }

            filter.status = req.query.status
        }

        // Priority filter
        const allowedPriorities = ["low", "medium", "high", "urgent"]

        if (req.query.priority) {
            if (!allowedPriorities.includes(req.query.priority)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid complaint priority"
                })
            }

            filter.priority = req.query.priority
        }

        // Category filter
        if (req.query.category) {
            filter.category = {
                $regex: req.query.category,
                $options: "i"
            }
        }

        // Search by title, description, or address
        if (req.query.search) {
            const search = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { address: { $regex: search, $options: "i" } }
            ]
        }

        const [complaints, totalComplaints] = await Promise.all([
            Complaint.find(filter)
                .select(
                    "title description category address images priority status validation.status upvoteCount downvoteCount assignedAuthorities reportedBy createdAt updatedAt"
                )
                .populate("assignedAuthorities.authority", "name")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Complaint.countDocuments(filter)
        ])

        return res.status(200).json({
            success: true,
            pagination: {
                currentPage: page,
                limit,
                totalComplaints,
                totalPages: Math.ceil(totalComplaints / limit)
            },
            complaints
        })

    } catch (error) {
        console.error("Get Organisation Complaints Error:", error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch complaints"
        })
    }
}


export const getOrganisationComplaintById = async (req, res) => {
    try {
        const { id } = req.params
        const organisationId = req.user.organisation

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid complaint ID"
            })
        }

        if (
            !organisationId ||
            !mongoose.Types.ObjectId.isValid(String(organisationId))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid organisation information"
            })
        }

        const complaint = await Complaint.findOne({
            _id: id,
            organisation: organisationId
        })
            .populate(
                "assignedAuthorities.authority",
                "name description status"
            )
            .populate(
                "departmentSelection.citizenSuggested",
                "name"
            )
            .populate(
                "departmentSelection.aiDetected",
                "name"
            )
            .populate(
                "departmentSelection.finalSelection",
                "name"
            )
            .lean()

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found"
            })
        }

        return res.status(200).json({
            success: true,
            complaint
        })

    } catch (error) {
        console.error("Get Complaint Details Error:", error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch complaint details"
        })
    }
}
