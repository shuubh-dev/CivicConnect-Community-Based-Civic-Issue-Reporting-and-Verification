import mongoose from "mongoose"

const organisationRequestSchema = new mongoose.Schema({
    organisationName: {
        type: String,
        required: true,
        trim: true
    },

    organisationType: {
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

    status: {
        type: String,
        enum: ["pending", "accepted", "rejected"],
        default: "pending"
    }

}, { timestamps: true })

const OrganisationRequest = mongoose.model("OrganisationRequest", organisationRequestSchema)

export default OrganisationRequest
