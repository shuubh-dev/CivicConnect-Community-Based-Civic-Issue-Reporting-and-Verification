import jwt from "jsonwebtoken"
import User from "./user.model.js"
import mongoose from "mongoose"
import OrganisationRequest from "../organisationRequest/organisationRequest.model.js"
import Organisation from "../organisation/organisation.model.js"
import RevenueTransaction from "../revenue/revenue.model.js"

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

        const organisation = await Organisation.findByIdAndUpdate(
            id,
            { $set: { status } },
            { new: true, runValidators: true }
        ).select("-citizenCodeHash -staffCodeHash")

        if (!organisation) {
            return res.status(404).json({
                success: false,
                message: "Organisation not found"
            })
        }

        return res.status(200).json({
            success: true,
            message: `Organisation ${status === "active" ? "activated" : "deactivated"} successfully`,
            organisation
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