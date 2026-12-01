import jwt from "jsonwebtoken"
import User from "./user.model.js"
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

