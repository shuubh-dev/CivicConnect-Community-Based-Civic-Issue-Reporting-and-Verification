
import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import {
    getOrganisationRequestById,
    acceptOrganisationRequest,
    rejectOrganisationRequest
} from "../../api/organisationRequest.api"

function RequestDetails() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [request, setRequest] = useState(null)
    const [loading, setLoading] = useState(true)
    const [actionLoading, setActionLoading] = useState(false)
    const [error, setError] = useState("")

    useEffect(() => {
        const fetchRequest = async () => {
            setLoading(true)

            try {
                const data = await getOrganisationRequestById(id)
                setRequest(data.request)
            } catch (error) {
                console.error("Failed to fetch request:", error)
                setError(
                    error.response?.data?.message ||
                    "Failed to load application details."
                )
            } finally {
                setLoading(false)
            }
        }

        fetchRequest()
    }, [id])

    const handleAccept = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to accept this application?"
        )

        if (!confirmed) return

        setActionLoading(true)
        setError("")

        try {
            await acceptOrganisationRequest(id)

            setRequest((prev) => ({
                ...prev,
                status: "accepted"
            }))
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to accept application."
            )
        } finally {
            setActionLoading(false)
        }
    }

    const handleReject = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to reject this application?"
        )

        if (!confirmed) return

        setActionLoading(true)
        setError("")

        try {
            await rejectOrganisationRequest(id)

            setRequest((prev) => ({
                ...prev,
                status: "rejected"
            }))
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to reject application."
            )
        } finally {
            setActionLoading(false)
        }
    }

    if (loading) {
        return <p className="text-sm text-gray-500">Loading request...</p>
    }

    if (!request) {
        return (
            <div>
                <p className="text-sm text-red-400">
                    {error || "Request not found."}
                </p>

                <button
                    onClick={() => navigate("/admin/requests")}
                    className="mt-4 text-sm text-gray-400 hover:text-white"
                >
                    ← Back to Requests
                </button>
            </div>
        )
    }

    const organisationDetails = [
        { label: "Organisation Name", value: request.organisationName },
        { label: "Organisation Type", value: request.organisationType },
        { label: "Street", value: request.address?.street },
        { label: "City", value: request.address?.city },
        { label: "State", value: request.address?.state },
        { label: "Pincode", value: request.address?.pincode }
    ]

    const headDetails = [
        { label: "Name", value: request.headDetails?.name },
        { label: "Email", value: request.headDetails?.email },
        { label: "Phone", value: request.headDetails?.phone }
    ]

    return (
        <div>
            <button
                onClick={() => navigate("/admin/requests")}
                className="mb-8 text-sm text-gray-400 hover:text-white"
            >
                ← Back to Requests
            </button>

            <h1 className="text-3xl font-semibold">
                Application Details
            </h1>

            <p className="mt-2 text-sm text-gray-500">
                Review organisation registration information
            </p>

            {error && (
                <p className="mt-5 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {error}
                </p>
            )}

            <div className="mt-8 rounded-xl border border-white/10 bg-[#0d0d0d] p-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-medium">
                        Organisation Details
                    </h2>

                    <span className="rounded-full border border-white/10 px-3 py-1 text-xs capitalize text-gray-400">
                        {request.status}
                    </span>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {organisationDetails.map((item) => (
                        <div key={item.label}>
                            <p className="text-xs text-gray-500">
                                {item.label}
                            </p>
                            <p className="mt-2 text-sm">
                                {item.value || "—"}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-[#0d0d0d] p-6">
                <h2 className="text-lg font-medium">
                    Head Details
                </h2>

                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {headDetails.map((item) => (
                        <div key={item.label}>
                            <p className="text-xs text-gray-500">
                                {item.label}
                            </p>
                            <p className="mt-2 text-sm">
                                {item.value || "—"}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-[#0d0d0d] p-6">
                <h2 className="text-lg font-medium">
                    Application Information
                </h2>

                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                        <p className="text-xs text-gray-500">
                            Application ID
                        </p>
                        <p className="mt-2 break-all text-sm">
                            {request._id}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-gray-500">
                            Submitted On
                        </p>
                        <p className="mt-2 text-sm">
                            {new Date(request.createdAt).toLocaleDateString("en-IN")}
                        </p>
                    </div>
                </div>
            </div>

            {request.status === "pending" && (
                <div className="mt-8 flex justify-end gap-4">
                    <button
                        onClick={handleReject}
                        disabled={actionLoading}
                        className="rounded-lg border border-red-500/30 bg-red-500/10 px-5 py-2.5 text-sm text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                    >
                        {actionLoading ? "Processing..." : "Reject Application"}
                    </button>

                    <button
                        onClick={handleAccept}
                        disabled={actionLoading}
                        className="rounded-lg border border-green-500/30 bg-green-500/10 px-5 py-2.5 text-sm text-green-400 transition hover:bg-green-500/20 disabled:opacity-50"
                    >
                        {actionLoading ? "Processing..." : "Accept Application"}
                    </button>
                </div>
            )}
        </div>
    )
}

export default RequestDetails
