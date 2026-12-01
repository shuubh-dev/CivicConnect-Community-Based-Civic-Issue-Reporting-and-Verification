import OrganisationRequest from "./organisationRequest.model.js"
import mongoose from "mongoose"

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
