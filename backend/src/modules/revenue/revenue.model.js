import mongoose from "mongoose"

const revenueSchema = new mongoose.Schema({
    organisation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organisation",
        required: true
    },

    request: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "OrganisationRequest",
        required: true,
        unique: true
    },

    amount: {
        type: Number,
        required: true,
        default: 15000,
        min: 0
    },

    currency: {
        type: String,
        default: "INR"
    },

    type: {
        type: String,
        enum: ["organisation_approval"],
        default: "organisation_approval"
    },

    status: {
        type: String,
        enum: ["credited"],
        default: "credited"
    }

}, { timestamps: true })

const RevenueTransaction = mongoose.model("RevenueTransaction", revenueSchema)

export default RevenueTransaction
