
import mongoose from "mongoose"

const complaintSchema = new mongoose.Schema({
    organisation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organisation",
        required: true,
        index: true
    },

    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150
    },

    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000
    },

    category: {
        type: String,
        required: true,
        trim: true
    },

    location: {
        type: {
            type: String,
            enum: ["Point"],
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
    },

    address: {
        type: String,
        trim: true,
        default: ""
    },

    images: [{
        url: {
            type: String,
            required: true
        },
        publicId: {
            type: String,
            default: null
        },
        capturedAt: {
            type: Date,
            default: null
        },
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],

    departmentSelection: {
        citizenSuggested: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Authority"
        }],

        aiDetected: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Authority"
        }],

        finalSelection: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Authority"
        }]
    },

    validation: {
        status: {
            type: String,
            enum: ["pending", "passed", "failed"],
            default: "pending"
        },

        geoTag: {
            status: {
                type: String,
                enum: ["pending", "passed", "failed"],
                default: "pending"
            },
            checkedAt: Date
        },

        imageRecency: {
            status: {
                type: String,
                enum: ["pending", "passed", "failed"],
                default: "pending"
            },
            checkedAt: Date
        },

        aiImageDetection: {
            status: {
                type: String,
                enum: ["pending", "passed", "failed"],
                default: "pending"
            },
            checkedAt: Date
        },

        duplicateDetection: {
            status: {
                type: String,
                enum: ["pending", "passed", "failed"],
                default: "pending"
            },
            duplicateOf: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Complaint",
                default: null
            },
            checkedAt: Date
        },

        departmentDetection: {
            status: {
                type: String,
                enum: ["pending", "passed", "failed"],
                default: "pending"
            },
            checkedAt: Date
        },

        failureReason: {
            type: String,
            default: null
        }
    },

    votes: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        value: {
            type: String,
            enum: ["upvote", "downvote"],
            required: true
        },
        votedAt: {
            type: Date,
            default: Date.now
        }
    }],

    upvoteCount: {
        type: Number,
        default: 0,
        min: 0
    },

    downvoteCount: {
        type: Number,
        default: 0,
        min: 0
    },

    priority: {
        type: String,
        enum: ["low", "medium", "high", "urgent"],
        default: "low"
    },

    assignedAuthorities: [{
        authority: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Authority",
            required: true
        },
        assignedAt: {
            type: Date,
            default: null
        },
        status: {
            type: String,
            enum: ["pending", "received", "in_progress", "completed"],
            default: "pending"
        }
    }],

    status: {
    type: String,
    enum: [
        "under_validation",
        "rejected",
        "published",
        "forwarded",
        "awaiting_verification",
        "removed",
        "resolved"
    ],
    default: "under_validation"
},

    publishedAt: {
        type: Date,
        default: null
    },

    forwardedAt: {
        type: Date,
        default: null
    },

    removedAt: {
        type: Date,
        default: null
    }

}, { timestamps: true })

complaintSchema.index({ location: "2dsphere" })
complaintSchema.index({ organisation: 1, status: 1 })
complaintSchema.index({ reportedBy: 1, createdAt: -1 })

const Complaint = mongoose.model("Complaint", complaintSchema)

export default Complaint
