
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

    boundary: {
        type: {
            type: String,
            enum: ["Polygon", "MultiPolygon"],
            required: true
        },
        coordinates: {
            type: Array,
            required: true
        },
        source: {
            type: String,
            enum: ["osm"],
            required: true
        },
        osmId: {
            type: String,
            required: true
        },
        osmType: {
            type: String,
            required: true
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
            trim: true,
            default: null
        }
    },

    headUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    // Head invitation
    headInvitationTokenHash: {
        type: String,
        default: null,
        select: false
    },

    headInvitationExpiresAt: {
        type: Date,
        default: null,
        select: false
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
