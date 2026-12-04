
import mongoose from "mongoose"
import crypto from "crypto"

import OrganisationRequest from "./organisationRequest.model.js"
import Organisation from "../organisation/organisation.model.js"
import RevenueTransaction from "../revenue/revenue.model.js"
import generateCode from "../../common/utils/generateCode.js"
import hashCode from "../../common/utils/hashCode.js"
import sendEmail from "../../common/utils/sendEmail.js"

export const getAllRequests = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query

        const filter = {}

        if (status) {
            if (!["pending", "accepted", "rejected"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid request status"
                })
            }

            filter.status = status
        }

        const currentPage = Math.max(1, Number(page))
        const pageLimit = Math.min(50, Math.max(1, Number(limit)))
        const skip = (currentPage - 1) * pageLimit

        const requests = await OrganisationRequest.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(pageLimit)

        const totalRequests = await OrganisationRequest.countDocuments(filter)

        return res.status(200).json({
            success: true,
            totalRequests,
            currentPage,
            totalPages: Math.ceil(totalRequests / pageLimit),
            requests
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch organisation requests"
        })
    }
}


export const getRequestById = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID"
            })
        }

        const request = await OrganisationRequest.findById(id)

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Organisation request not found"
            })
        }

        return res.status(200).json({
            success: true,
            request
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch organisation request"
        })
    }
}


export const rejectRequest = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID"
            })
        }

        const request = await OrganisationRequest.findById(id)

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Organisation request not found"
            })
        }

        if (request.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Request has already been reviewed"
            })
        }

        request.status = "rejected"
        await request.save()

        return res.status(200).json({
            success: true,
            message: "Organisation request rejected successfully",
            request
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to reject organisation request"
        })
    }
}



export const acceptRequest = async (req, res) => {
    const session = await mongoose.startSession()

    let organisation

    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID"
            })
        }

        const request = await OrganisationRequest.findById(id)

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Organisation request not found"
            })
        }

        if (request.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Request has already been reviewed"
            })
        }

        const citizenCode = generateCode(request.organisationName, "CTZ")
        const staffCode = generateCode(request.organisationName, "AUTH")
        const headCode = generateCode(request.organisationName, "HEAD")

        const citizenCodeHash = hashCode(citizenCode)
        const staffCodeHash = hashCode(staffCode)
        const headCodeHash = hashCode(headCode)

        // Generate single-use Head invitation
        const headInvitationToken = crypto.randomBytes(32).toString("hex")
        const headInvitationTokenHash = hashCode(headInvitationToken)

        const headInvitationExpiresAt = new Date(
            Date.now() + 24 * 60 * 60 * 1000
        )

        await session.withTransaction(async () => {
            const organisationData = new Organisation({
                name: request.organisationName,
                type: request.organisationType,
                address: request.address,
                headDetails: request.headDetails,
                boundary: request.boundary,
                request: request._id,
                citizenCodeHash,
                staffCodeHash,
                headCodeHash,
                headInvitationTokenHash,
                headInvitationExpiresAt,
                approvedBy: req.user._id
            })

            await organisationData.save({ session })

            const revenueTransaction = new RevenueTransaction({
                organisation: organisationData._id,
                request: request._id,
                amount: 15000
            })

            await revenueTransaction.save({ session })

            const updatedRequest = await OrganisationRequest.findOneAndUpdate(
                {
                    _id: id,
                    status: "pending"
                },
                {
                    $set: { status: "accepted" }
                },
                {
                    returnDocument: "after",
                    session
                }
            )

            if (!updatedRequest) {
                throw new Error("Request has already been reviewed")
            }

            organisation = organisationData
        })

        let emailSent = true

        try {
            const frontendUrl = process.env.FRONTEND_URL.replace(/\/$/, "")

            const headRegistrationUrl =
                `${frontendUrl}/head/register?token=${headInvitationToken}`

            const emailHtml = `
                <h2>Congratulations! Your organisation has been approved.</h2>

                <p>Your organisation <strong>${request.organisationName}</strong>
                has been approved on CivicConnect.</p>

                <p><strong>Organisation ID:</strong> ${organisation._id}</p>

                <h3>Registration Codes</h3>

                <p><strong>Citizen Registration Code:</strong> ${citizenCode}</p>

                <p><strong>Worker Registration Code:</strong> ${staffCode}</p>

                <p><strong>Head Registration Code:</strong> ${headCode}</p>

                <p>Please keep these codes secure.</p>

                <hr />

                <h3>Complete Your Head Account Registration</h3>

                <p>Use the link below to register your Head account.
                Your name, email and organisation details will be filled in automatically.</p>

                <a href="${headRegistrationUrl}"
                   style="
                       display: inline-block;
                       padding: 12px 20px;
                       background-color: #2563eb;
                       color: #ffffff;
                       text-decoration: none;
                       border-radius: 6px;
                   ">
                    Register as Organisation Head
                </a>

                <p>This invitation is single-use and expires in 24 hours.</p>

                <p>If you did not expect this email, please contact CivicConnect support.</p>
            `

            await sendEmail(
                request.headDetails.email,
                "CivicConnect - Organisation Approved",
                emailHtml
            )

        } catch (emailError) {
            console.error("Approval email failed:", emailError)
            emailSent = false
        }

        const safeOrganisation = organisation.toObject()

        delete safeOrganisation.citizenCodeHash
        delete safeOrganisation.staffCodeHash
        delete safeOrganisation.headCodeHash
        delete safeOrganisation.headInvitationTokenHash
        delete safeOrganisation.headInvitationExpiresAt

        return res.status(200).json({
            success: true,
            message: "Organisation request accepted successfully",
            emailSent,
            organisation: safeOrganisation
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to accept organisation request"
        })

    } finally {
        await session.endSession()
    }
}


export const submitRequest = async (req, res) => {
    try {
        const {
            organisationName,
            organisationType,
            address,
            headDetails,
            boundary
        } = req.body

        if (
            !organisationName?.trim() ||
            !organisationType ||
            !address?.street?.trim() ||
            !address?.city?.trim() ||
            !address?.state?.trim() ||
            !address?.pincode?.trim() ||
            !headDetails?.name?.trim() ||
            !headDetails?.email?.trim() ||
            !headDetails?.phone?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }

        if (
            !boundary ||
            !["Polygon", "MultiPolygon"].includes(boundary.type) ||
            !Array.isArray(boundary.coordinates) ||
            boundary.coordinates.length === 0 ||
            boundary.source !== "osm" ||
            !boundary.osmId ||
            !["way", "relation"].includes(boundary.osmType)
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid OpenStreetMap boundary is required"
            })
        }

        const existingRequest = await OrganisationRequest.findOne({
            organisationName: organisationName.trim(),
            "address.city": address.city.trim(),
            status: { $in: ["pending", "accepted"] }
        })

        if (existingRequest) {
            return res.status(409).json({
                success: false,
                message: "An application for this organisation already exists"
            })
        }

        const request = await OrganisationRequest.create({
            organisationName,
            organisationType,
            address,
            headDetails,
            boundary
        })

        return res.status(201).json({
            success: true,
            message: "Organisation application submitted successfully",
            request
        })

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }

        console.error(error)

        return res.status(500).json({
            success: false,
            message: "Failed to submit organisation application"
        })
    }
}
