
import jwt from "jsonwebtoken"
import User from "./user.model.js"
import Organisation from "../organisation/organisation.model.js"
import Authority from "../authority/authority.model.js"

export const verifyAdmin = async (req, res, next) => {
    try {
        const token = req.cookies.adminToken

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Login required"
            })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const admin = await User.findOne({
            _id: decoded.id,
            platformRole: "admin",
            status: "active"
        })

        if (!admin) {
            return res.status(403).json({
                success: false,
                message: "Admin access denied"
            })
        }

        req.user = admin
        next()

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        })
    }
}

export const verifyOrganisationUser = async (req, res, next) => {
    try {
        const token = req.cookies.userToken

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Login required"
            })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await User.findOne({
            _id: decoded.id,
            platformRole: "user",
            status: "active"
        })

        if (!user || !user.organisation) {
            return res.status(403).json({
                success: false,
                message: "User access denied"
            })
        }

        const organisation = await Organisation.findOne({
            _id: user.organisation,
            status: "active"
        })

        if (!organisation) {
            return res.status(403).json({
                success: false,
                message: "Your organisation is inactive"
            })
        }

        req.user = user
        req.organisation = organisation

        next()

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        })
    }
}

export const verifyHead = async (req, res, next) => {
    try {
        await verifyOrganisationUser(req, res, async () => {
            if (req.user.organisationRole !== "head") {
                return res.status(403).json({
                    success: false,
                    message: "Head access denied"
                })
            }

            if (String(req.organisation.headUser) !== String(req.user._id)) {
                return res.status(403).json({
                    success: false,
                    message: "Head account access denied"
                })
            }

            next()
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Authentication failed"
        })
    }
}

export const verifySupervisor = async (req, res, next) => {
    try {
        await verifyOrganisationUser(req, res, async () => {
            if (req.user.organisationRole !== "authority" || !req.user.authority) {
                return res.status(403).json({
                    success: false,
                    message: "Supervisor access denied"
                })
            }

            const authority = await Authority.findOne({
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

            req.authority = authority

            next()
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Authentication failed"
        })
    }
}
