
import mongoose from "mongoose"
import bcrypt from "bcryptjs"

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    phone: {
        type: String,
        trim: true,
        default: null
    },
    password: {
        type: String,
        required: function () {
            return this.platformRole === "admin" ||
                (
                    ["head", "authority"].includes(this.organisationRole) &&
                    this.status === "active"
                )
        },
        minlength: 8,
        select: false
    },
    platformRole: {
        type: String,
        enum: ["admin", "user"],
        default: "user"
    },
    authority: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Authority",
        default: null
    },
    organisation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organisation",
        default: null
    },
    organisationRole: {
        type: String,
        enum: ["head", "authority", "worker", "citizen"]
    },
    status: {
        type: String,
        enum: ["pending", "active", "suspended"],
        default: "active"
    },
    invitationTokenHash: {
        type: String,
        default: null,
        select: false
    },
    invitationExpiresAt: {
        type: Date,
        default: null,
        select: false
    }
}, { timestamps: true })

userSchema.pre("save", async function () {
    if (!this.isModified("password") || !this.password) return

    this.password = await bcrypt.hash(this.password, 12)
})

userSchema.methods.comparePassword = async function (password) {
    return bcrypt.compare(password, this.password)
}

const User = mongoose.model("User", userSchema)

export default User
