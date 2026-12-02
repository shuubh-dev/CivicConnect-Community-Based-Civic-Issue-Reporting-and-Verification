import mongoose from "mongoose"
import jwt from "jsonwebtoken"
import crypto from "crypto"

import User from "./user.model.js"
import OTP from "./otp.model.js"
import OrganisationRequest from "../organisationRequest/organisationRequest.model.js"
import Organisation from "../organisation/organisation.model.js"
import RevenueTransaction from "../revenue/revenue.model.js"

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


export const sendHeadOTP = async (req, res) => {
    try {
        const { organisationCode, email } = req.body

        if (!organisationCode || !email) {
            return res.status(400).json({
                success: false,
                message: "Organisation code and email are required"
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const organisation = await Organisation.findOne({
            headCodeHash: hashCode(organisationCode.trim()),
            status: "active",
            headUser: null
        })

        if (!organisation) {
            return res.status(400).json({
                success: false,
                message: "Invalid or already used Head Registration Code"
            })
        }

        if (organisation.headDetails.email !== normalizedEmail) {
            return res.status(400).json({
                success: false,
                message: "Email does not match organisation registration details"
            })
        }

        const existingOTP = await OTP.findOne({
            email: normalizedEmail,
            purpose: "head-registration"
        }).sort({ createdAt: -1 })

        if (
            existingOTP &&
            Date.now() - existingOTP.createdAt.getTime() < 60000
        ) {
            return res.status(429).json({
                success: false,
                message: "Please wait before requesting another OTP"
            })
        }

        await OTP.deleteMany({
            email: normalizedEmail,
            purpose: "head-registration"
        })

        const otp = crypto.randomInt(100000, 1000000).toString()

        await OTP.create({
            email: normalizedEmail,
            otpHash: hashCode(otp),
            purpose: "head-registration",
            expiresAt: new Date(Date.now() + 2 * 60 * 1000)
        })

        await sendEmail(
            normalizedEmail,
            "CivicConnect - Head Registration OTP",
            `<h2>Head Registration Verification</h2>
             <p>Your OTP is:</p>
             <h1>${otp}</h1>
             <p>This OTP expires in 5 minutes.</p>
             <p>Do not share this OTP with anyone.</p>`
        )

        return res.status(200).json({
            success: true,
            message: "OTP sent successfully"
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to send OTP"
        })
    }
}


export const verifyHeadOTP = async (req, res) => {
    try {
        const { email, otp } = req.body

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        if (!/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            })
        }

        const otpRecord = await OTP.findOne({
            email: normalizedEmail,
            purpose: "head-registration",
            verified: false
        }).sort({ createdAt: -1 })

        if (!otpRecord || otpRecord.expiresAt <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "OTP is invalid or expired"
            })
        }

        if (otpRecord.attempts >= 5) {
            return res.status(429).json({
                success: false,
                message: "Maximum OTP attempts exceeded"
            })
        }

        if (otpRecord.otpHash !== hashCode(otp)) {
            otpRecord.attempts += 1
            await otpRecord.save()

            return res.status(400).json({
                success: false,
                message: "Incorrect OTP"
            })
        }

        const organisation = await Organisation.findOne({
            "headDetails.email": normalizedEmail,
            headUser: null,
            status: "active"
        })

        if (!organisation) {
            return res.status(400).json({
                success: false,
                message: "Head registration is not available"
            })
        }

        otpRecord.verified = true
        await otpRecord.save()

        const verificationToken = jwt.sign(
            {
                email: normalizedEmail,
                organisationId: organisation._id,
                purpose: "head-registration"
            },
            process.env.JWT_SECRET,
            { expiresIn: "10m" }
        )

        return res.status(200).json({
            success: true,
            message: "Email verified successfully",
            verificationToken
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "OTP verification failed"
        })
    }
}


export const registerHead = async (req, res) => {
    const session = await mongoose.startSession()

    try {
        const {
            name,
            email,
            phone,
            password,
            verificationToken
        } = req.body

        if (!name || !email || !phone || !password || !verificationToken) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        let decoded

        try {
            decoded = jwt.verify(
                verificationToken,
                process.env.JWT_SECRET
            )
        } catch {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired verification token"
            })
        }

        if (
            decoded.purpose !== "head-registration" ||
            decoded.email !== normalizedEmail
        ) {
            return res.status(401).json({
                success: false,
                message: "Email verification failed"
            })
        }

        const organisation = await Organisation.findOne({
            _id: decoded.organisationId,
            "headDetails.email": normalizedEmail,
            "headDetails.name": name.trim(),
            "headDetails.phone": phone.trim(),
            status: "active",
            headUser: null
        })

        if (!organisation) {
            return res.status(400).json({
                success: false,
                message: "Head registration details are invalid or already registered"
            })
        }

        const otpRecord = await OTP.findOne({
            email: normalizedEmail,
            purpose: "head-registration",
            verified: true
        })

        if (!otpRecord) {
            return res.status(400).json({
                success: false,
                message: "Email verification is required"
            })
        }

        await session.withTransaction(async () => {
            const users = await User.create([{
                name: name.trim(),
                email: normalizedEmail,
                phone: phone.trim(),
                password,
                platformRole: "user",
                organisation: organisation._id,
                organisationRole: "head",
                status: "active"
            }], { session })

            const updatedOrganisation = await Organisation.findOneAndUpdate(
                {
                    _id: organisation._id,
                    headUser: null,
                    status: "active"
                },
                {
                    $set: {
                        headUser: users[0]._id
                    }
                },
                {
                    returnDocument: "after",
                    runValidators: true,
                    session
                }
            )

            if (!updatedOrganisation) {
                throw new Error("Head account has already been registered")
            }

            await OTP.deleteMany({
                email: normalizedEmail,
                purpose: "head-registration"
            }).session(session)
        })

        return res.status(201).json({
            success: true,
            message: "Head registered successfully. You can now log in."
        })

    } catch (error) {
        console.error(error)

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email or phone number is already registered"
            })
        }

        return res.status(500).json({
            success: false,
            message: error.message || "Head registration failed"
        })

    } finally {
        await session.endSession()
    }
}


export const headLogin = async (req, res) => {
    try {
        const { identifier, password } = req.body

        if (!identifier || !password) {
            return res.status(400).json({
                success: false,
                message: "Email/phone and password are required"
            })
        }

        const user = await User.findOne({
            $or: [
                { email: identifier.trim().toLowerCase() },
                { phone: identifier.trim() }
            ],
            platformRole: "user",
            organisationRole: "head",
            status: "active"
        }).select("+password")

        if (!user || !await user.comparePassword(password)) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            })
        }

        const organisation = await Organisation.findOne({
            _id: user.organisation,
            status: "active"
        })

        if (!organisation || String(organisation.headUser) !== String(user._id)) {
            return res.status(403).json({
                success: false,
                message: "Organisation access denied"
            })
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.organisationRole,
                organisation: user.organisation
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        )

        res.cookie("userToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        })

        return res.status(200).json({
            success: true,
            message: "Head login successful",
            head: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.organisationRole,
                organisation: organisation._id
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
