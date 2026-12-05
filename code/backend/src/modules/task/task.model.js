
import mongoose from "mongoose"

const taskSchema = new mongoose.Schema({
    organisation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organisation",
        required: true,
        index: true
    },

    complaint: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Complaint",
        required: true
    },

    authority: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Authority",
        required: true
    },

    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    assignedTo: {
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

    deadline: {
        type: Date,
        required: true
    },

    status: {
        type: String,
        enum: [
            "assigned",
            "acknowledged",
            "in_progress",
            "submitted",
            "rejected",
            "completed",
            "overdue",
            "cancelled"
        ],
        default: "assigned"
    },

    acknowledgedAt: {
        type: Date,
        default: null
    },

    startedAt: {
        type: Date,
        default: null
    },

    completedAt: {
        type: Date,
        default: null
    },

    evidence: [{
        imageUrl: {
            type: String,
            required: true
        },

        publicId: {
            type: String,
            default: null
        },

        location: {
            type: {
                type: String,
                enum: ["Point"],
                default: "Point"
            },

            coordinates: {
                type: [Number],
                default: undefined
            }
        },

        submittedAt: {
            type: Date,
            default: Date.now
        },

        reviewStatus: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },

        reviewReason: {
            type: String,
            default: null
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        reviewedAt: {
            type: Date,
            default: null
        }
    }],

    history: [{
        action: {
            type: String,
            required: true
        },

        performedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        details: {
            type: String,
            default: ""
        },

        performedAt: {
            type: Date,
            default: Date.now
        }
    }],

    escalation: {
        isEscalated: {
            type: Boolean,
            default: false
        },

        escalatedAt: {
            type: Date,
            default: null
        },

        reason: {
            type: String,
            default: null
        }
    }

}, { timestamps: true })

taskSchema.index({ authority: 1, status: 1 })
taskSchema.index({ assignedTo: 1, status: 1 })
taskSchema.index({ complaint: 1 })
taskSchema.index({ deadline: 1, status: 1 })

const Task = mongoose.model("Task", taskSchema)

export default Task
