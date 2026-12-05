import mongoose from "mongoose"
import crypto from "crypto"

import Authority from "./authority.model.js"
import User from "../user/user.model.js"

import hashCode from "../../common/utils/hashCode.js"
import sendEmail from "../../common/utils/sendEmail.js"
import Complaint from "../complaint/complaint.model.js"
import Task from "../task/task.model.js"

export const createAuthority = async (req, res) => {
    try {
        const { name, description } = req.body || {}

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Authority name is required"
            })
        }

        const authority = await Authority.create({
            name: name.trim(),
            description: description?.trim() || "",
            organisation: req.user.organisation,
            createdBy: req.user._id
        })

        return res.status(201).json({
            success: true,
            message: "Authority created successfully",
            authority
        })

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An authority with this name already exists"
            })
        }

        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to create authority"
        })
    }
}

export const getAuthorities = async (req, res) => {
    try {
        const authorities = await Authority.find({
            organisation: req.user.organisation
        })
            .populate("supervisor", "name email phone status")
            .sort({ createdAt: -1 })

        return res.status(200).json({
            success: true,
            count: authorities.length,
            authorities
        })
    } catch (error) {
        console.error(error)
        return res.status(500).json({
            success: false,
            message: "Failed to fetch authorities"
        })
    }
}

export const getAuthorityById = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid authority ID"
            })
        }

        const authority = await Authority.findOne({
            _id: id,
            organisation: req.user.organisation
        }).populate("supervisor", "name email phone status")

        if (!authority) {
            return res.status(404).json({
                success: false,
                message: "Authority not found"
            })
        }

        return res.status(200).json({
            success: true,
            authority
        })
    } catch (error) {
        console.error(error)
        return res.status(500).json({
            success: false,
            message: "Failed to fetch authority"
        })
    }
}

export const updateAuthority = async (req, res) => {
    try {
        const { id } = req.params
        const { name, description } = req.body || {}

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid authority ID"
            })
        }

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Authority name is required"
            })
        }

        const authority = await Authority.findOne({
            _id: id,
            organisation: req.user.organisation
        })

        if (!authority) {
            return res.status(404).json({
                success: false,
                message: "Authority not found"
            })
        }

        authority.name = name.trim()
        authority.description = description?.trim() || ""

        await authority.save()

        return res.status(200).json({
            success: true,
            message: "Authority updated successfully",
            authority
        })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An authority with this name already exists"
            })
        }

        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to update authority"
        })
    }
}



export const assignSupervisor = async (req, res) => {
    let supervisor = null
    let authority = null
    let isNewUser = false
    let isPendingUser = false
    let previousUserData = null

    try {
        const { id } = req.params
        const { name, email, phone, staffCode } = req.body || {}

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid authority ID"
            })
        }

        if (!name?.trim() || !email?.trim() || !staffCode?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name, email and staff code are required"
            })
        }

        if (hashCode(staffCode.trim()) !== req.organisation.staffCodeHash) {
            return res.status(401).json({
                success: false,
                message: "Invalid organisation staff code"
            })
        }

        authority = await Authority.findOne({
            _id: id,
            organisation: req.organisation._id,
            status: "active",
            supervisor: null
        })

        if (!authority) {
            return res.status(404).json({
                success: false,
                message: "Authority not found or already has a supervisor"
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        let existingUser = await User.findOne({
            email: normalizedEmail
        }).select("+invitationTokenHash +invitationExpiresAt")

        // Generate invitation details
        const invitationToken = crypto.randomBytes(32).toString("hex")
        const invitationTokenHash = hashCode(invitationToken)
        const invitationExpiresAt = new Date(
            Date.now() + 24 * 60 * 60 * 1000
        )

        if (existingUser) {

            // Existing account must belong to the same organisation
            if (
                existingUser.organisation?.toString() !==
                req.organisation._id.toString()
            ) {
                return res.status(409).json({
                    success: false,
                    message: "This email belongs to another organisation"
                })
            }

            // Only previously removed authority accounts can be reused
            if (existingUser.organisationRole !== "authority") {
                return res.status(409).json({
                    success: false,
                    message: "This email is already registered with another role"
                })
            }

            // Account must not already be assigned
            if (existingUser.authority) {
                return res.status(409).json({
                    success: false,
                    message: "This supervisor is already assigned to another authority"
                })
            }

            // Suspended accounts cannot be reassigned
            if (existingUser.status === "suspended") {
                return res.status(403).json({
                    success: false,
                    message: "This account is suspended and cannot be assigned"
                })
            }

            if (!["pending", "active"].includes(existingUser.status)) {
                return res.status(409).json({
                    success: false,
                    message: "This account cannot be assigned as a supervisor"
                })
            }

            supervisor = existingUser
            isPendingUser = existingUser.status === "pending"

            // Preserve previous values in case assignment fails
            previousUserData = {
                name: existingUser.name,
                phone: existingUser.phone,
                authority: existingUser.authority,
                invitationTokenHash: existingUser.invitationTokenHash,
                invitationExpiresAt: existingUser.invitationExpiresAt
            }

            // Reuse the existing account
            supervisor.name = name.trim()
            supervisor.phone = phone?.trim() || null
            supervisor.authority = authority._id

            // Generate a fresh invitation only for pending accounts
            if (isPendingUser) {
                supervisor.invitationTokenHash = invitationTokenHash
                supervisor.invitationExpiresAt = invitationExpiresAt
            }

            await supervisor.save()

        } else {

            // Create a new supervisor account
            supervisor = await User.create({
                name: name.trim(),
                email: normalizedEmail,
                phone: phone?.trim() || null,
                platformRole: "user",
                organisation: req.organisation._id,
                organisationRole: "authority",
                authority: authority._id,
                status: "pending",
                invitationTokenHash,
                invitationExpiresAt
            })

            isNewUser = true
            isPendingUser = true
        }

        // Assign supervisor to authority
        const assignedAuthority = await Authority.findOneAndUpdate(
            {
                _id: authority._id,
                organisation: req.organisation._id,
                status: "active",
                supervisor: null
            },
            {
                $set: {
                    supervisor: supervisor._id
                }
            },
            {
                new: true
            }
        )

        if (!assignedAuthority) {
            throw new Error(
                "A supervisor has already been assigned to this authority"
            )
        }

        // Send invitation only when the account is pending
        if (isPendingUser) {
            const registrationUrl =
                `${process.env.FRONTEND_URL}/supervisor/register?token=${invitationToken}`

            await sendEmail(
                normalizedEmail,
                "CivicConnect - Supervisor Invitation",
                `
                    <h2>Welcome to CivicConnect</h2>
                    <p>Hello ${name.trim()},</p>
                    <p>You have been appointed as the supervisor of
                    <strong>${authority.name}</strong> at
                    <strong>${req.organisation.name}</strong>.</p>
                    <p>Complete your account registration using the link below:</p>
                    <a href="${registrationUrl}">Complete Registration</a>
                    <p>This invitation expires in 24 hours.</p>
                `
            )
        }

        return res.status(isNewUser ? 201 : 200).json({
            success: true,
            message: isNewUser
                ? "Supervisor invitation sent successfully"
                : isPendingUser
                    ? "Existing supervisor account reassigned and new invitation sent successfully"
                    : "Existing supervisor account reassigned successfully",
            supervisor: {
                id: supervisor._id,
                name: supervisor.name,
                email: supervisor.email,
                phone: supervisor.phone,
                authority: authority._id,
                status: supervisor.status
            }
        })

    } catch (error) {
        console.error("Assign supervisor error:", error)

        // Remove the authority association
        if (authority && supervisor) {
            await Authority.findOneAndUpdate(
                {
                    _id: authority._id,
                    organisation: req.organisation._id,
                    supervisor: supervisor._id
                },
                {
                    $set: { supervisor: null }
                }
            ).catch(console.error)
        }

        // Roll back account changes
        if (isNewUser && supervisor) {
            await User.findByIdAndDelete(supervisor._id)
                .catch(console.error)

        } else if (previousUserData && supervisor) {
            await User.findByIdAndUpdate(
                supervisor._id,
                {
                    $set: previousUserData
                }
            ).catch(console.error)
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            })
        }

        if (error.message?.includes("already been assigned")) {
            return res.status(409).json({
                success: false,
                message: error.message
            })
        }

        return res.status(500).json({
            success: false,
            message: "Failed to assign supervisor"
        })
    }
}



export const updatePendingSupervisor = async (req, res) => {
    try {
        const { id } = req.params
        const { name, email, phone, staffCode } = req.body || {}

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid authority ID"
            })
        }

        if (
            !name?.trim() ||
            !email?.trim() ||
            !staffCode?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, email and staff code are required"
            })
        }

        if (hashCode(staffCode.trim()) !== req.organisation.staffCodeHash) {
            return res.status(401).json({
                success: false,
                message: "Invalid organisation staff code"
            })
        }

        const authority = await Authority.findOne({
            _id: id,
            organisation: req.organisation._id,
            status: "active"
        })

        if (!authority || !authority.supervisor) {
            return res.status(404).json({
                success: false,
                message: "Authority or assigned supervisor not found"
            })
        }

        const supervisor = await User.findOne({
            _id: authority.supervisor,
            organisation: req.organisation._id,
            authority: authority._id,
            organisationRole: "authority",
            status: "pending"
        }).select("+invitationTokenHash +invitationExpiresAt")

        if (!supervisor) {
            return res.status(409).json({
                success: false,
                message: "Only supervisors with pending invitations can be edited. Remove the registered supervisor and invite the correct person."
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: supervisor._id }
        })

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            })
        }

        // Generate a completely new invitation.
        // The previous invitation token becomes invalid.
        const invitationToken = crypto.randomBytes(32).toString("hex")

        supervisor.name = name.trim()
        supervisor.email = normalizedEmail
        supervisor.phone = phone?.trim() || null
        supervisor.invitationTokenHash = hashCode(invitationToken)
        supervisor.invitationExpiresAt = new Date(
            Date.now() + 24 * 60 * 60 * 1000
        )

        await supervisor.save()

        const registrationUrl =
            `${process.env.FRONTEND_URL}/supervisor/register?token=${invitationToken}`

        try {
            await sendEmail(
                normalizedEmail,
                "CivicConnect - Updated Supervisor Invitation",
                `
                    <h2>Updated CivicConnect Invitation</h2>
                    <p>Hello ${name.trim()},</p>
                    <p>You have been invited as the supervisor of
                    <strong>${authority.name}</strong> at
                    <strong>${req.organisation.name}</strong>.</p>
                    <p>Complete your account registration using the updated invitation:</p>
                    <a href="${registrationUrl}">Complete Registration</a>
                    <p>This invitation expires in 24 hours.</p>
                `
            )
        } catch (emailError) {
            console.error("Updated supervisor invitation email failed:", emailError)

            return res.status(502).json({
                success: false,
                message: "Supervisor details were updated, but the invitation email could not be sent. Please retry the invitation."
            })
        }

        return res.status(200).json({
            success: true,
            message: "Supervisor details updated and a new invitation sent successfully",
            supervisor: {
                id: supervisor._id,
                name: supervisor.name,
                email: supervisor.email,
                phone: supervisor.phone,
                authority: authority._id,
                status: supervisor.status
            }
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to update supervisor details"
        })
    }
}


export const getSupervisorDashboardStats = async (req, res) => {
    try {
        const authorityId = req.authority._id
        const organisationId = req.organisation._id
        const now = new Date()

        const [
            totalWorkers,
            totalComplaints,
            awaitingAcknowledgement,
            inProgress,
            pendingEvidenceReview,
            completed,
            overdue
        ] = await Promise.all([
            User.countDocuments({
                organisation: organisationId,
                authority: authorityId,
                organisationRole: "worker",
                status: "active"
            }),

            Complaint.countDocuments({
                organisation: organisationId,
                "assignedAuthorities.authority": authorityId
            }),

            Task.countDocuments({
                authority: authorityId,
                status: "assigned"
            }),

            Task.countDocuments({
                authority: authorityId,
                status: { $in: ["acknowledged", "in_progress"] }
            }),

            Task.countDocuments({
                authority: authorityId,
                status: "submitted"
            }),

            Task.countDocuments({
                authority: authorityId,
                status: "completed"
            }),

            Task.countDocuments({
                authority: authorityId,
                deadline: { $lt: now },
                status: {
                    $nin: ["completed", "cancelled"]
                }
            })
        ])

        return res.status(200).json({
            success: true,
            stats: {
                totalWorkers,
                totalComplaints,
                awaitingAcknowledgement,
                inProgress,
                pendingEvidenceReview,
                completed,
                overdue
            }
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch supervisor dashboard statistics"
        })
    }
}


export const getAuthorityWisePerformance = async (req, res) => {
    try {
        const organisationId = req.user.organisation
        const now = new Date()

        const authorities = await Authority.aggregate([
            {
                $match: {
                    organisation: new mongoose.Types.ObjectId(
                        organisationId.toString()
                    )
                }
            },

            {
                $lookup: {
                    from: "complaints",
                    let: { authorityId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                organisation: new mongoose.Types.ObjectId(
                                    organisationId.toString()
                                ),
                                $expr: {
                                    $in: [
                                        "$$authorityId",
                                        {
                                            $ifNull: [
                                                "$assignedAuthorities.authority",
                                                []
                                            ]
                                        }
                                    ]
                                }
                            }
                        },
                        {
                            $count: "total"
                        }
                    ],
                    as: "complaintStats"
                }
            },

            {
                $lookup: {
                    from: "tasks",
                    let: { authorityId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                organisation: new mongoose.Types.ObjectId(
                                    organisationId.toString()
                                ),
                                $expr: {
                                    $eq: ["$authority", "$$authorityId"]
                                }
                            }
                        },
                        {
                            $group: {
                                _id: null,

                                totalTasks: {
                                    $sum: 1
                                },

                                completedTasks: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$status", "completed"] },
                                            1,
                                            0
                                        ]
                                    }
                                },

                                overdueTasks: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $and: [
                                                    {
                                                        $not: [
                                                            {
                                                                $in: [
                                                                    "$status",
                                                                    ["completed", "cancelled"]
                                                                ]
                                                            }
                                                        ]
                                                    },
                                                    {
                                                        $or: [
                                                            {
                                                                $eq: [
                                                                    "$status",
                                                                    "overdue"
                                                                ]
                                                            },
                                                            {
                                                                $lt: [
                                                                    "$deadline",
                                                                    now
                                                                ]
                                                            }
                                                        ]
                                                    }
                                                ]
                                            },
                                            1,
                                            0
                                        ]
                                    }
                                },

                                pendingTasks: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $and: [
                                                    {
                                                        $not: [
                                                            {
                                                                $in: [
                                                                    "$status",
                                                                    ["completed", "cancelled"]
                                                                ]
                                                            }
                                                        ]
                                                    },
                                                    {
                                                        $gte: [
                                                            "$deadline",
                                                            now
                                                        ]
                                                    },
                                                    {
                                                        $ne: [
                                                            "$status",
                                                            "overdue"
                                                        ]
                                                    }
                                                ]
                                            },
                                            1,
                                            0
                                        ]
                                    }
                                }
                            }
                        }
                    ],
                    as: "taskStats"
                }
            },

            {
                $project: {
                    _id: 0,

                    authorityId: "$_id",
                    name: 1,
                    status: 1,

                    totalComplaints: {
                        $ifNull: [
                            { $arrayElemAt: ["$complaintStats.total", 0] },
                            0
                        ]
                    },

                    totalTasks: {
                        $ifNull: [
                            { $arrayElemAt: ["$taskStats.totalTasks", 0] },
                            0
                        ]
                    },

                    completedTasks: {
                        $ifNull: [
                            { $arrayElemAt: ["$taskStats.completedTasks", 0] },
                            0
                        ]
                    },

                    pendingTasks: {
                        $ifNull: [
                            { $arrayElemAt: ["$taskStats.pendingTasks", 0] },
                            0
                        ]
                    },

                    overdueTasks: {
                        $ifNull: [
                            { $arrayElemAt: ["$taskStats.overdueTasks", 0] },
                            0
                        ]
                    }
                }
            },

            {
                $addFields: {
                    completionRate: {
                        $cond: [
                            { $eq: ["$totalTasks", 0] },
                            0,
                            {
                                $round: [
                                    {
                                        $multiply: [
                                            {
                                                $divide: [
                                                    "$completedTasks",
                                                    "$totalTasks"
                                                ]
                                            },
                                            100
                                        ]
                                    },
                                    2
                                ]
                            }
                        ]
                    }
                }
            },

            {
                $sort: {
                    name: 1
                }
            }
        ])

        return res.status(200).json({
            success: true,
            count: authorities.length,
            authorities
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch authority-wise performance"
        })
    }
}


export const removeSupervisor = async (req, res) => {
    const session = await mongoose.startSession()

    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid authority ID"
            })
        }

        let removedSupervisor

        await session.withTransaction(async () => {
            const authority = await Authority.findOne({
                _id: id,
                organisation: req.user.organisation
            }).session(session)

            if (!authority) {
                const error = new Error("Authority not found")
                error.statusCode = 404
                throw error
            }

            if (!authority.supervisor) {
                const error = new Error("No supervisor is assigned")
                error.statusCode = 400
                throw error
            }

            const supervisorId = authority.supervisor

            removedSupervisor = await User.findOneAndUpdate(
                {
                    _id: supervisorId,
                    organisation: req.user.organisation,
                    organisationRole: "authority",
                    authority: authority._id
                },
                {
                    $set: {
                        authority: null,
                        invitationTokenHash: null,
                        invitationExpiresAt: null
                    }
                },
                {
                    new: true,
                    session
                }
            )

            authority.supervisor = null
            await authority.save({ session })
        })

        return res.status(200).json({
            success: true,
            message: "Supervisor removed successfully",
            supervisor: removedSupervisor
                ? {
                    id: removedSupervisor._id,
                    name: removedSupervisor.name,
                    email: removedSupervisor.email,
                    status: removedSupervisor.status
                }
                : null
        })

    } catch (error) {
        console.error(error)

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to remove supervisor"
        })
    } finally {
        await session.endSession()
    }
}
