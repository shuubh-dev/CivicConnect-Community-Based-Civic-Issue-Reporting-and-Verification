import "dotenv/config"
import mongoose from "mongoose"
import connectDB from "../common/config/db.js"
import User from "../modules/users/user.model.js"

const createAdmin = async () => {
    try {
        await connectDB()

        const existingAdmin = await User.findOne({
            email: process.env.ADMIN_EMAIL
        })

        if (existingAdmin) {
            console.log("Admin already exists")
            return
        }

        await User.create({
            name: process.env.ADMIN_NAME,
            email: process.env.ADMIN_EMAIL,
            password: process.env.ADMIN_PASSWORD,
            platformRole: "admin",
            status: "active"
        })

        console.log("Admin created successfully")
    } catch (error) {
        console.error(error.message)
    } finally {
        await mongoose.disconnect()
    }
}

await createAdmin()