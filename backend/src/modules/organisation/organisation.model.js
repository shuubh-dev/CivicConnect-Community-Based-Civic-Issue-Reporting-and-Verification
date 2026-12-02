import mongoose from "mongoose"

const organisationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    type: {
        type: String,
        required: true,
        enum: ["college", "university", "society", "hostel", "apartment", "other"]
    },

    address: {
        street: {
            type: String,
            required: true,
            trim: true
        },
        city: {
            type: String,
            required: true,
            trim: true
        },
        state: {
            type: String,
            required: true,
            trim: true
        },
        pincode: {
            type: String,
            required: true,
            trim: true
        }
    },

    headDetails: {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        phone: {
            type: String,
            required: true,
            trim: true
        }
    },

    headUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    request: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "OrganisationRequest",
        required: true,
        unique: true
    },

    citizenCodeHash: {
        type: String,
        required: true
    },

    staffCodeHash: {
        type: String,
        required: true
    },

    headCodeHash: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active"
    },

    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }

}, { timestamps: true })

const Organisation = mongoose.model("Organisation", organisationSchema)

export default Organisation