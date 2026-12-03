import mongoose from "mongoose"
import Task from "./task.model.js"
import Authority from "../authority/authority.model.js"

export const getAllOrganisationTasks = async (req, res) => {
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

        const filter = {
            organisation: new mongoose.Types.ObjectId(String(organisationId))
        }

        // Status filter
        const allowedStatuses = [
            "assigned",
            "acknowledged",
            "in_progress",
            "submitted",
            "rejected",
            "completed",
            "overdue",
            "cancelled"
        ]

        if (req.query.status) {
            if (!allowedStatuses.includes(req.query.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid task status"
                })
            }

            if (req.query.status === "overdue") {
                filter.$or = [
                    { status: "overdue" },
                    {
                        deadline: { $lt: new Date() },
                        status: { $nin: ["completed", "cancelled"] }
                    }
                ]
            } else {
                filter.status = req.query.status
            }
        }

        // Authority filter
        if (req.query.authority) {
            if (!mongoose.Types.ObjectId.isValid(req.query.authority)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid authority ID"
                })
            }

            filter.authority = new mongoose.Types.ObjectId(req.query.authority)
        }

        // Complaint filter
        if (req.query.complaint) {
            if (!mongoose.Types.ObjectId.isValid(req.query.complaint)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid complaint ID"
                })
            }

            filter.complaint = new mongoose.Types.ObjectId(req.query.complaint)
        }

        // Search by task title or description
        if (req.query.search) {
            const search = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

            filter.$and = [
                ...(filter.$and || []),
                {
                    $or: [
                        { title: { $regex: search, $options: "i" } },
                        { description: { $regex: search, $options: "i" } }
                    ]
                }
            ]
        }

        const [tasks, totalTasks] = await Promise.all([
            Task.find(filter)
                .populate("authority", "name status")
                .populate("complaint", "title status priority")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Task.countDocuments(filter)
        ])

        return res.status(200).json({
            success: true,
            pagination: {
                currentPage: page,
                limit,
                totalTasks,
                totalPages: Math.ceil(totalTasks / limit)
            },
            tasks
        })

    } catch (error) {
        console.error("Get Organisation Tasks Error:", error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch tasks"
        })
    }
}


export const getOrganisationTaskStats = async (req, res) => {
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

        const now = new Date()

        const stats = await Task.aggregate([
            {
                $match: {
                    organisation: new mongoose.Types.ObjectId(
                        String(organisationId)
                    )
                }
            },
            {
                $group: {
                    _id: null,

                    totalTasks: { $sum: 1 },

                    assigned: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "assigned"] }, 1, 0]
                        }
                    },

                    acknowledged: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "acknowledged"] }, 1, 0]
                        }
                    },

                    inProgress: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "in_progress"] }, 1, 0]
                        }
                    },

                    submitted: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "submitted"] }, 1, 0]
                        }
                    },

                    rejected: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "rejected"] }, 1, 0]
                        }
                    },

                    completed: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "completed"] }, 1, 0]
                        }
                    },

                    cancelled: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0]
                        }
                    },

                    overdue: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $lt: ["$deadline", now] },
                                        {
                                            $not: {
                                                $in: [
                                                    "$status",
                                                    ["completed", "cancelled"]
                                                ]
                                            }
                                        }
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalTasks: 1,
                    assigned: 1,
                    acknowledged: 1,
                    inProgress: 1,
                    submitted: 1,
                    rejected: 1,
                    completed: 1,
                    overdue: 1,
                    cancelled: 1
                }
            }
        ])

        const taskStats = stats[0] || {
            totalTasks: 0,
            assigned: 0,
            acknowledged: 0,
            inProgress: 0,
            submitted: 0,
            rejected: 0,
            completed: 0,
            overdue: 0,
            cancelled: 0
        }

        return res.status(200).json({
            success: true,
            stats: taskStats
        })

    } catch (error) {
        console.error("Organisation Task Stats Error:", error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch task statistics"
        })
    }
}


export const getAuthorityTasks = async (req, res) => {
    try {
        const { id } = req.params
        const organisationId = req.user.organisation

        // Validate authority ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid authority ID"
            })
        }

        // Validate organisation ID
        if (
            !organisationId ||
            !mongoose.Types.ObjectId.isValid(String(organisationId))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid organisation information"
            })
        }

        const orgId = new mongoose.Types.ObjectId(String(organisationId))
        const authorityId = new mongoose.Types.ObjectId(id)

        // Verify authority belongs to Head's organisation
        const authority = await Authority.findOne({
            _id: authorityId,
            organisation: orgId
        }).select("name status").lean()

        if (!authority) {
            return res.status(404).json({
                success: false,
                message: "Authority not found"
            })
        }

        // Pagination
        const page = Math.max(1, parseInt(req.query.page) || 1)
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10))
        const skip = (page - 1) * limit

        const filter = {
            organisation: orgId,
            authority: authorityId
        }

        // Status filter
        const allowedStatuses = [
            "assigned",
            "acknowledged",
            "in_progress",
            "submitted",
            "rejected",
            "completed",
            "overdue",
            "cancelled"
        ]

        if (req.query.status) {
            if (!allowedStatuses.includes(req.query.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid task status"
                })
            }

            if (req.query.status === "overdue") {
                filter.$and = [
                    {
                        $or: [
                            { status: "overdue" },
                            {
                                deadline: { $lt: new Date() },
                                status: {
                                    $nin: ["completed", "cancelled"]
                                }
                            }
                        ]
                    }
                ]
            } else {
                filter.status = req.query.status
            }
        }

        // Search by title or description
        if (req.query.search) {
            const search = req.query.search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            )

            filter.$and = [
                ...(filter.$and || []),
                {
                    $or: [
                        { title: { $regex: search, $options: "i" } },
                        { description: { $regex: search, $options: "i" } }
                    ]
                }
            ]
        }

        const [tasks, totalTasks] = await Promise.all([
            Task.find(filter)
                .populate("complaint", "title status priority")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Task.countDocuments(filter)
        ])

        return res.status(200).json({
            success: true,
            authority,
            pagination: {
                currentPage: page,
                limit,
                totalTasks,
                totalPages: Math.ceil(totalTasks / limit)
            },
            tasks
        })

    } catch (error) {
        console.error("Get Authority Tasks Error:", error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch authority tasks"
        })
    }
}
