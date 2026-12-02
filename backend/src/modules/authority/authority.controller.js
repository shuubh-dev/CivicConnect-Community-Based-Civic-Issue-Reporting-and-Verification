import mongoose from "mongoose"
import crypto from "crypto"

import Authority from "./authority.model.js"
import User from "../user/user.model.js"

import hashCode from "../../common/utils/hashCode.js"
import sendEmail from "../../common/utils/sendEmail.js"

export const createAuthority = async (req, res) => {
    try {
        const { name, description } = req.body || {}

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Authority name is required"
            })
        }

        const authority = await Authority.create({
            name: name.trim(),
            description: description?.trim() || "",
            organisation: req.user.organisation,
            createdBy: req.user._id
        })

        return res.status(201).json({
            success: true,
            message: "Authority created successfully",
            authority
        })

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An authority with this name already exists"
            })
        }

        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to create authority"
        })
    }
}

export const getAuthorities = async (req, res) => {
    try {
        const authorities = await Authority.find({
            organisation: req.user.organisation
        })
            .populate("supervisor", "name email phone")
            .sort({ createdAt: -1 })

        return res.status(200).json({
            success: true,
            count: authorities.length,
            authorities
        })
    } catch (error) {
        console.error(error)
        return res.status(500).json({
            success: false,
            message: "Failed to fetch authorities"
        })
    }
}

export const getAuthorityById = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid authority ID"
            })
        }

        const authority = await Authority.findOne({
            _id: id,
            organisation: req.user.organisation
        }).populate("supervisor", "name email phone")

        if (!authority) {
            return res.status(404).json({
                success: false,
                message: "Authority not found"
            })
        }

        return res.status(200).json({
            success: true,
            authority
        })
    } catch (error) {
        console.error(error)
        return res.status(500).json({
            success: false,
            message: "Failed to fetch authority"
        })
    }
}

export const updateAuthority = async (req, res) => {
    try {
        const { id } = req.params
        const { name, description } = req.body || {}

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid authority ID"
            })
        }

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Authority name is required"
            })
        }

        const authority = await Authority.findOne({
            _id: id,
            organisation: req.user.organisation
        })

        if (!authority) {
            return res.status(404).json({
                success: false,
                message: "Authority not found"
            })
        }

        authority.name = name.trim()
        authority.description = description?.trim() || ""

        await authority.save()

        return res.status(200).json({
            success: true,
            message: "Authority updated successfully",
            authority
        })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An authority with this name already exists"
            })
        }

        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to update authority"
        })
    }
}


export const assignSupervisor = async (req, res) => {
    try {
        const { id } = req.params
        const { name, email, phone, staffCode } = req.body || {}

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid authority ID"
            })
        }

        if (!name?.trim() || !email?.trim() || !staffCode?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name, email and staff code are required"
            })
        }

        if (hashCode(staffCode.trim()) !== req.organisation.staffCodeHash) {
            return res.status(401).json({
                success: false,
                message: "Invalid organisation staff code"
            })
        }

        const authority = await Authority.findOne({
            _id: id,
            organisation: req.organisation._id,
            status: "active",
            supervisor: null
        })

        if (!authority) {
            return res.status(404).json({
                success: false,
                message: "Authority not found or already has a supervisor"
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const existingUser = await User.findOne({
            email: normalizedEmail
        })

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            })
        }

        const invitationToken = crypto.randomBytes(32).toString("hex")
        const invitationTokenHash = hashCode(invitationToken)
        const invitationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)

        const supervisor = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            phone: phone?.trim() || null,
            platformRole: "user",
            organisation: req.organisation._id,
            organisationRole: "authority",
            authority: authority._id,
            status: "pending",
            invitationTokenHash,
            invitationExpiresAt
        })

        const assignedAuthority = await Authority.findOneAndUpdate(
            {
                _id: authority._id,
                organisation: req.organisation._id,
                supervisor: null
            },
            {
                $set: {
                    supervisor: supervisor._id
                }
            },
            {
                new: true
            }
        )

        if (!assignedAuthority) {
            await User.findByIdAndDelete(supervisor._id)

            return res.status(409).json({
                success: false,
                message: "A supervisor has already been assigned to this authority"
            })
        }

        const registrationUrl =
            `${process.env.FRONTEND_URL}/supervisor/register?token=${invitationToken}`

        try {
            await sendEmail(
                normalizedEmail,
                "CivicConnect - Supervisor Invitation",
                `
                    <h2>Welcome to CivicConnect</h2>
                    <p>Hello ${name.trim()},</p>
                    <p>You have been appointed as the supervisor of <strong>${authority.name}</strong> at <strong>${req.organisation.name}</strong>.</p>
                    <p>Complete your account registration using the link below:</p>
                    <a href="${registrationUrl}">Complete Registration</a>
                    <p>This invitation expires in 24 hours.</p>
                `
            )
        } catch (emailError) {
            await Authority.findByIdAndUpdate(authority._id, {
                $set: { supervisor: null }
            })

            await User.findByIdAndDelete(supervisor._id)

            throw emailError
        }

        return res.status(201).json({
            success: true,
            message: "Supervisor invitation sent successfully",
            supervisor: {
                id: supervisor._id,
                name: supervisor.name,
                email: supervisor.email,
                phone: supervisor.phone,
                authority: authority._id,
                status: supervisor.status
            }
        })

    } catch (error) {
        console.error(error)

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            })
        }

        return res.status(500).json({
            success: false,
            message: "Failed to assign supervisor"
        })
    }
}

