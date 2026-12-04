import mongoose from "mongoose"
import jwt from "jsonwebtoken"

import User from "./user.model.js"
import OrganisationRequest from "../organisationRequest/organisationRequest.model.js"
import Organisation from "../organisation/organisation.model.js"
import RevenueTransaction from "../revenue/revenue.model.js"
import Authority from "../authority/authority.model.js"
import Complaint from "../complaint/complaint.model.js"
import Task from "../task/task.model.js"

import generateCode from "../../common/utils/generateCode.js"
import hashCode from "../../common/utils/hashCode.js"
import sendEmail from "../../common/utils/sendEmail.js"

export const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            })
        }

        const admin = await User.findOne({
            email: email.toLowerCase(),
            platformRole: "admin",
            status: "active"
        }).select("+password")

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            })
        }

        const isPasswordValid = await admin.comparePassword(password)

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            })
        }

        const token = jwt.sign(
            {
                id: admin._id,
                role: admin.platformRole
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        )

        res.cookie("adminToken", token, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000,
        })

        return res.status(200).json({
            success: true,
            message: "Admin login successful",
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.platformRole
            }
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const getAdmin = async (req, res) => {
    res.status(200).json({
        success: true,
        admin: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.platformRole
        }
    })
}

export const adminLogout = (req, res) => {
    res.clearCookie("adminToken", {
        httpOnly: true,
    })

    return res.status(200).json({
        success: true,
        message: "Admin logged out successfully"
    })
}


export const getDashboardStats = async (req, res) => {
    try {
        const totalOrganisations = await Organisation.countDocuments()

        const pendingRequests = await OrganisationRequest.countDocuments({ status: "pending" })

        const acceptedRequests = await OrganisationRequest.countDocuments({ status: "accepted" })

        const rejectedRequests = await OrganisationRequest.countDocuments({ status: "rejected" })

        const revenue = await RevenueTransaction.aggregate([
            {
                $match: { status: "credited" }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$amount" }
                }
            }
        ])

        const totalRevenue = revenue.length > 0 ? revenue[0].totalRevenue : 0

        return res.status(200).json({
            success: true,
            stats: {
                totalOrganisations,
                pendingRequests,
                acceptedRequests,
                rejectedRequests,
                totalRevenue
            }
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics"
        })
    }
}

export const getAllOrganisations = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query

        const filter = {}

        if (status) {
            if (!["active", "inactive"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid organisation status"
                })
            }

            filter.status = status
        }

        const currentPage = Math.max(1, Number(page))
        const pageLimit = Math.min(50, Math.max(1, Number(limit)))
        const skip = (currentPage - 1) * pageLimit

        const organisations = await Organisation.find(filter)
            .select("-citizenCodeHash -staffCodeHash")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(pageLimit)

        const totalOrganisations = await Organisation.countDocuments(filter)

        return res.status(200).json({
            success: true,
            totalOrganisations,
            currentPage,
            totalPages: Math.ceil(totalOrganisations / pageLimit),
            organisations
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch organisations"
        })
    }
}

export const getOrganisationById = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid organisation ID"
            })
        }

        const organisation = await Organisation.findById(id)
            .select("-citizenCodeHash -staffCodeHash")

        if (!organisation) {
            return res.status(404).json({
                success: false,
                message: "Organisation not found"
            })
        }

        return res.status(200).json({
            success: true,
            organisation
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch organisation"
        })
    }
}


export const updateOrganisationStatus = async (req, res) => {
    try {
        const { id } = req.params
        const { status } = req.body

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid organisation ID"
            })
        }

        if (!["active", "inactive"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid organisation status"
            })
        }

        const organisation = await Organisation.findById(id)

        if (!organisation) {
            return res.status(404).json({
                success: false,
                message: "Organisation not found"
            })
        }

        if (status === "active" && !organisation.headCodeHash) {
            const headCode = generateCode(organisation.name, "HEAD")
            const citizenCode = generateCode(organisation.name, "CTZ")
            const staffCode = generateCode(organisation.name, "AUTH")

            organisation.headCodeHash = hashCode(headCode)
            organisation.citizenCodeHash = hashCode(citizenCode)
            organisation.staffCodeHash = hashCode(staffCode)

            await organisation.save()

            await sendEmail(
                organisation.headDetails.email,
                "CivicConnect - Head Registration Code",
                `
                    <h2>Welcome to CivicConnect</h2>
                    <p>Your organisation has been approved.</p>
                    <p>Use the following code to register your Head account:</p>
                    <h3>${headCode}</h3>
                    <p>Keep this code confidential.</p>
                `
            )
        }

        organisation.status = status
        await organisation.save()

        return res.status(200).json({
            success: true,
            message: `Organisation ${status === "active" ? "activated" : "deactivated"} successfully`
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to update organisation status"
        })
    }
}


export const getRevenueStats = async (req, res) => {
    try {
        const revenue = await RevenueTransaction.aggregate([
            {
                $match: {
                    status: "credited"
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: {
                        $sum: "$amount"
                    },
                    totalTransactions: {
                        $sum: 1
                    },
                    averageRevenue: {
                        $avg: "$amount"
                    }
                }
            }
        ])

        const stats = revenue.length > 0
            ? revenue[0]
            : {
                totalRevenue: 0,
                totalTransactions: 0,
                averageRevenue: 0
            }

        return res.status(200).json({
            success: true,
            stats: {
                totalRevenue: stats.totalRevenue,
                totalTransactions: stats.totalTransactions,
                averageRevenue: stats.averageRevenue
            }
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch revenue statistics"
        })
    }
}

export const getRevenueTransactions = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query

        const currentPage = Math.max(1, Number(page))
        const pageLimit = Math.min(50, Math.max(1, Number(limit)))
        const skip = (currentPage - 1) * pageLimit

        const transactions = await RevenueTransaction.find()
            .populate("organisation", "name type")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(pageLimit)

        const totalTransactions = await RevenueTransaction.countDocuments()

        return res.status(200).json({
            success: true,
            totalTransactions,
            currentPage,
            totalPages: Math.ceil(totalTransactions / pageLimit),
            transactions
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch revenue transactions"
        })
    }
}


export const registerHead = async (req, res) => {
    const session = await mongoose.startSession()

    try {
        const { verificationToken, password, confirmPassword } = req.body || {}

        if (!verificationToken || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Verification token, password and confirm password are required"
            })
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            })
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            })
        }

        let decoded

        try {
            decoded = jwt.verify(
                verificationToken,
                process.env.JWT_SECRET
            )
        } catch {
            return res.status(401).json({
                success: false,
                message: "Verification token is invalid or expired"
            })
        }

        if (
            decoded.purpose !== "head-registration" ||
            !decoded.organisationId ||
            !decoded.email ||
            !decoded.invitationTokenHash
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid verification token"
            })
        }

        let createdUser

        await session.withTransaction(async () => {
            const organisation = await Organisation.findOne({
                _id: decoded.organisationId,
                status: "active",
                headUser: null,
                headInvitationTokenHash: decoded.invitationTokenHash,
                headInvitationExpiresAt: { $gt: new Date() }
            })
                .select("+headInvitationTokenHash +headInvitationExpiresAt")
                .session(session)

            if (!organisation) {
                const error = new Error(
                    "Invitation is invalid, expired or already used"
                )
                error.statusCode = 400
                throw error
            }

            if (
                organisation.headDetails.email.trim().toLowerCase() !==
                decoded.email
            ) {
                const error = new Error("Email verification failed")
                error.statusCode = 401
                throw error
            }

            const existingUser = await User.findOne({
                email: decoded.email
            }).session(session)

            if (existingUser) {
                const error = new Error(
                    "An account with this email already exists"
                )
                error.statusCode = 409
                throw error
            }

            const [user] = await User.create([{
                name: organisation.headDetails.name,
                email: decoded.email,
                phone: organisation.headDetails.phone || null,
                password,
                platformRole: "user",
                organisation: organisation._id,
                organisationRole: "head",
                status: "active"
            }], { session })

            const updatedOrganisation = await Organisation.findOneAndUpdate(
                {
                    _id: organisation._id,
                    status: "active",
                    headUser: null,
                    headInvitationTokenHash: decoded.invitationTokenHash,
                    headInvitationExpiresAt: { $gt: new Date() }
                },
                {
                    $set: {
                        headUser: user._id,
                        headInvitationTokenHash: null,
                        headInvitationExpiresAt: null
                    }
                },
                {
                    new: true,
                    session
                }
            )

            if (!updatedOrganisation) {
                const error = new Error(
                    "Head registration could not be completed"
                )
                error.statusCode = 409
                throw error
            }

            createdUser = user
        })

        const userToken = jwt.sign(
            {
                id: createdUser._id,
                role: createdUser.organisationRole,
                organisation: createdUser.organisation
            },
            process.env.JWT_SECRET,
            { expiresIn: "24h" }
        )

        res.cookie("userToken", userToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        })

        return res.status(201).json({
            success: true,
            message: "Head account created successfully",
            user: {
                id: createdUser._id,
                name: createdUser.name,
                email: createdUser.email,
                organisation: createdUser.organisation,
                organisationRole: createdUser.organisationRole
            }
        })

    } catch (error) {
        console.error(error)

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Head registration failed"
        })

    } finally {
        await session.endSession()
    }
}

export const headLogin = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            })
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase(),
            platformRole: "user",
            organisationRole: "head",
            status: "active"
        }).select("+password")

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            })
        }

        const organisation = await Organisation.findOne({
            _id: user.organisation,
            status: "active",
            headUser: user._id
        })

        if (!organisation) {
            return res.status(403).json({
                success: false,
                message: "Organisation is inactive or account is not linked"
            })
        }

        const userToken = jwt.sign(
            {
                id: user._id,
                role: user.organisationRole,
                organisation: user.organisation
            },
            process.env.JWT_SECRET,
            { expiresIn: "24h" }
        )

        res.cookie("userToken", userToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        })

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                organisation: user.organisation,
                organisationRole: user.organisationRole
            }
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Head login failed"
        })
    }
}

export const getHead = async (req, res) => {
    return res.status(200).json({
        success: true,
        head: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            phone: req.user.phone,
            role: req.user.organisationRole
        },
        organisation: {
            id: req.organisation._id,
            name: req.organisation.name,
            type: req.organisation.type
        }
    })
}

export const headLogout = (req, res) => {
    res.clearCookie("userToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    })

    return res.status(200).json({
        success: true,
        message: "Head logged out successfully"
    })
}






export const verifyHeadDetails = async (req, res) => {
    try {
        const { token } = req.body || {}

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Invitation token is required"
            })
        }

        const organisation = await Organisation.findOne({
            headInvitationTokenHash: hashCode(token),
            headInvitationExpiresAt: { $gt: new Date() },
            status: "active",
            headUser: null
        }).select("+headInvitationTokenHash +headInvitationExpiresAt")

        if (!organisation) {
            return res.status(400).json({
                success: false,
                message: "Invitation is invalid, expired or already used"
            })
        }

        const normalizedEmail = organisation.headDetails.email
            .trim()
            .toLowerCase()

        const verificationToken = jwt.sign(
            {
                organisationId: organisation._id,
                email: normalizedEmail,
                invitationTokenHash: organisation.headInvitationTokenHash,
                purpose: "head-registration"
            },
            process.env.JWT_SECRET,
            { expiresIn: "10m" }
        )

        return res.status(200).json({
            success: true,
            message: "Invitation verified successfully",
            verificationToken,
            head: {
                name: organisation.headDetails.name,
                email: normalizedEmail,
                organisation: organisation.name
            }
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to verify Head invitation"
        })
    }
}



export const verifySupervisorInvitation = async (req, res) => {
    try {
        const { token } = req.body || {}

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Invitation token is required"
            })
        }

        const supervisor = await User.findOne({
            invitationTokenHash: hashCode(token),
            invitationExpiresAt: { $gt: new Date() },
            organisationRole: "authority",
            status: "pending"
        })
            .select("+invitationTokenHash +invitationExpiresAt")
            .populate("organisation", "name status")
            .populate("authority", "name status supervisor")

        if (
            !supervisor ||
            !supervisor.organisation ||
            supervisor.organisation.status !== "active" ||
            !supervisor.authority ||
            supervisor.authority.status !== "active" ||
            String(supervisor.authority.supervisor) !== String(supervisor._id)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invitation is invalid or expired"
            })
        }

        const verificationToken = jwt.sign(
            {
                id: supervisor._id,
                purpose: "supervisor-registration"
            },
            process.env.JWT_SECRET,
            { expiresIn: "10m" }
        )

        return res.status(200).json({
            success: true,
            message: "Invitation verified successfully",
            verificationToken,
            supervisor: {
                name: supervisor.name,
                email: supervisor.email,
                organisation: supervisor.organisation.name,
                authority: supervisor.authority.name
            }
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to verify supervisor invitation"
        })
    }
}

export const registerSupervisor = async (req, res) => {
    const session = await mongoose.startSession()

    try {
        const { verificationToken, password, confirmPassword } = req.body || {}

        if (!verificationToken || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Verification token, password and confirm password are required"
            })
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            })
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            })
        }

        let decoded

        try {
            decoded = jwt.verify(
                verificationToken,
                process.env.JWT_SECRET
            )
        } catch {
            return res.status(401).json({
                success: false,
                message: "Verification token is invalid or expired"
            })
        }

        if (decoded.purpose !== "supervisor-registration") {
            return res.status(401).json({
                success: false,
                message: "Invalid verification token"
            })
        }

        let registeredSupervisor

        await session.withTransaction(async () => {
            const supervisor = await User.findOne({
                _id: decoded.id,
                organisationRole: "authority",
                status: "pending",
                invitationExpiresAt: { $gt: new Date() }
            })
                .select("+invitationTokenHash +invitationExpiresAt")
                .session(session)

            if (!supervisor || !supervisor.invitationTokenHash) {
                const error = new Error(
                    "Invitation is invalid, expired or already used"
                )
                error.statusCode = 400
                throw error
            }

            const organisation = await Organisation.findOne({
                _id: supervisor.organisation,
                status: "active"
            }).session(session)

            if (!organisation) {
                const error = new Error("Organisation is inactive")
                error.statusCode = 403
                throw error
            }

            const authority = await mongoose.model("Authority").findOne({
                _id: supervisor.authority,
                organisation: supervisor.organisation,
                supervisor: supervisor._id,
                status: "active"
            }).session(session)

            if (!authority) {
                const error = new Error(
                    "Supervisor is no longer assigned to this authority"
                )
                error.statusCode = 403
                throw error
            }

            supervisor.password = password
            supervisor.status = "active"
            supervisor.invitationTokenHash = null
            supervisor.invitationExpiresAt = null

            await supervisor.save({ session })

            registeredSupervisor = supervisor
        })

        const userToken = jwt.sign(
            {
                id: registeredSupervisor._id,
                role: registeredSupervisor.organisationRole,
                organisation: registeredSupervisor.organisation
            },
            process.env.JWT_SECRET,
            { expiresIn: "24h" }
        )

        res.cookie("userToken", userToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        })

        return res.status(201).json({
            success: true,
            message: "Supervisor account created successfully",
            user: {
                id: registeredSupervisor._id,
                name: registeredSupervisor.name,
                email: registeredSupervisor.email,
                organisation: registeredSupervisor.organisation,
                authority: registeredSupervisor.authority,
                organisationRole: registeredSupervisor.organisationRole
            }
        })

    } catch (error) {
        console.error(error)

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Supervisor registration failed"
        })

    } finally {
        await session.endSession()
    }
}


export const supervisorLogin = async (req, res) => {
    try {
        const { email, password } = req.body || {}

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            })
        }

        const supervisor = await User.findOne({
            email: email.trim().toLowerCase(),
            platformRole: "user",
            organisationRole: "authority",
            status: "active"
        }).select("+password")

        if (!supervisor || !(await supervisor.comparePassword(password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            })
        }

        const organisation = await Organisation.findOne({
            _id: supervisor.organisation,
            status: "active"
        })

        if (!organisation) {
            return res.status(403).json({
                success: false,
                message: "Organisation is inactive"
            })
        }

        const authority = await mongoose.model("Authority").findOne({
            _id: supervisor.authority,
            organisation: organisation._id,
            supervisor: supervisor._id,
            status: "active"
        })

        if (!authority) {
            return res.status(403).json({
                success: false,
                message: "Supervisor assignment is inactive or invalid"
            })
        }

        const userToken = jwt.sign(
            {
                id: supervisor._id,
                role: supervisor.organisationRole,
                organisation: supervisor.organisation,
                authority: supervisor.authority
            },
            process.env.JWT_SECRET,
            { expiresIn: "24h" }
        )

        res.cookie("userToken", userToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        })

        return res.status(200).json({
            success: true,
            message: "Supervisor login successful",
            user: {
                id: supervisor._id,
                name: supervisor.name,
                email: supervisor.email,
                organisation: supervisor.organisation,
                authority: authority._id,
                authorityName: authority.name,
                organisationRole: supervisor.organisationRole
            }
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Supervisor login failed"
        })
    }
}


export const getSupervisor = async (req, res) => {
    try {
        const authority = await mongoose.model("Authority").findOne({
            _id: req.user.authority,
            organisation: req.organisation._id,
            supervisor: req.user._id,
            status: "active"
        })

        if (!authority) {
            return res.status(403).json({
                success: false,
                message: "Supervisor assignment is inactive or invalid"
            })
        }

        return res.status(200).json({
            success: true,
            supervisor: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                phone: req.user.phone,
                organisationRole: req.user.organisationRole
            },
            organisation: {
                id: req.organisation._id,
                name: req.organisation.name
            },
            authority: {
                id: authority._id,
                name: authority.name,
                description: authority.description
            }
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch supervisor details"
        })
    }
}


export const supervisorLogout = (req, res) => {
    res.clearCookie("userToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    })

    return res.status(200).json({
        success: true,
        message: "Supervisor logged out successfully"
    })
}

export const getHeadDashboardStats = async (req, res) => {
    try {
        const organisationId = req.organisation._id
        const now = new Date()

        const [
            totalAuthorities,
            activeAuthorities,
            totalSupervisors,
            totalWorkers,
            totalComplaints,
            publishedComplaints,
            forwardedComplaints,
            totalTasks,
            pendingTasks,
            inProgressTasks,
            completedTasks,
            overdueTasks
        ] = await Promise.all([

            Authority.countDocuments({
                organisation: organisationId
            }),

            Authority.countDocuments({
                organisation: organisationId,
                status: "active"
            }),

            User.countDocuments({
                organisation: organisationId,
                organisationRole: "authority",
                status: "active"
            }),

            User.countDocuments({
                organisation: organisationId,
                organisationRole: "worker",
                status: "active"
            }),

            Complaint.countDocuments({
                organisation: organisationId
            }),

            Complaint.countDocuments({
                organisation: organisationId,
                status: "published"
            }),

            Complaint.countDocuments({
                organisation: organisationId,
                status: "forwarded"
            }),

            Task.countDocuments({
                organisation: organisationId
            }),

            Task.countDocuments({
                organisation: organisationId,
                status: "assigned"
            }),

            Task.countDocuments({
                organisation: organisationId,
                status: {
                    $in: ["acknowledged", "in_progress"]
                }
            }),

            Task.countDocuments({
                organisation: organisationId,
                status: "completed"
            }),

            Task.countDocuments({
                organisation: organisationId,
                deadline: { $lt: now },
                status: {
                    $nin: ["completed", "cancelled"]
                }
            })
        ])

        return res.status(200).json({
            success: true,
            stats: {
                authorities: {
                    total: totalAuthorities,
                    active: activeAuthorities
                },
                totalSupervisors,
                totalWorkers,
                complaints: {
                    total: totalComplaints,
                    published: publishedComplaints,
                    forwarded: forwardedComplaints
                },
                tasks: {
                    total: totalTasks,
                    pending: pendingTasks,
                    inProgress: inProgressTasks,
                    completed: completedTasks,
                    overdue: overdueTasks
                }
            }
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch Head dashboard statistics"
        })
    }
}