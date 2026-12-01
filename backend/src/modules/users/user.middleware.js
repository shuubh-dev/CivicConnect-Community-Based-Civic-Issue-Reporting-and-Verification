import jwt from "jsonwebtoken"
import User from "./user.model.js"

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