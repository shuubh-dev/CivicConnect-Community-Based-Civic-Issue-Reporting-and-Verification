import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import {
    getOrganisationById,
    updateOrganisationStatus
} from "../../api/admin.api"

function OrganisationDetails() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [organisation, setOrganisation] = useState(null)
    const [loading, setLoading] = useState(true)
    const [updating, setUpdating] = useState(false)
    const [error, setError] = useState("")

    useEffect(() => {
        const fetchOrganisation = async () => {
            try {
                const response = await getOrganisationById(id)
                setOrganisation(response.organisation)
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to load organisation"
                )
            } finally {
                setLoading(false)
            }
        }

        fetchOrganisation()
    }, [id])

    const handleStatusChange = async () => {
        const newStatus =
            organisation.status === "active" ? "inactive" : "active"

        const confirmed = window.confirm(
            `Are you sure you want to ${newStatus === "active" ? "activate" : "deactivate"} this organisation?`
        )

        if (!confirmed) return

        setUpdating(true)
        setError("")

        try {
            const response = await updateOrganisationStatus(id, newStatus)
            setOrganisation(response.organisation)
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to update organisation status"
            )
        } finally {
            setUpdating(false)
        }
    }

    if (loading) {
        return (
            <p className="text-sm text-gray-500">
                Loading organisation...
            </p>
        )
    }

    if (error && !organisation) {
        return <p className="text-sm text-red-400">{error}</p>
    }

    if (!organisation) return null

    const address = organisation.address || {}
    const head = organisation.headDetails || {}

    return (
        <div>
            <button
                onClick={() => navigate("/admin/organisations")}
                className="mb-8 text-sm text-gray-400 hover:text-white"
            >
                ← Back to Organisations
            </button>

            <div className="flex flex-wrap items-start justify-between gap-5">
                <div>
                    <h1 className="text-3xl font-semibold">
                        {organisation.name}
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        {organisation.type}
                    </p>
                </div>

                <span
                    className={`rounded-full px-4 py-2 text-xs ${
                        organisation.status === "active"
                            ? "bg-green-500/10 text-green-400"
                            : "bg-red-500/10 text-red-400"
                    }`}
                >
                    {organisation.status}
                </span>
            </div>

            {error && (
                <p className="mt-5 text-sm text-red-400">{error}</p>
            )}

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#0d0d0d] p-6">
                    <h2 className="mb-6 text-lg font-medium">
                        Organisation Details
                    </h2>

                    <div className="space-y-5 text-sm">
                        <Detail label="Organisation Name" value={organisation.name} />
                        <Detail label="Organisation Type" value={organisation.type} />
                        <Detail label="Street" value={address.street} />
                        <Detail label="City" value={address.city} />
                        <Detail label="State" value={address.state} />
                        <Detail label="Pincode" value={address.pincode} />
                    </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0d0d0d] p-6">
                    <h2 className="mb-6 text-lg font-medium">
                        Head Details
                    </h2>

                    <div className="space-y-5 text-sm">
                        <Detail label="Name" value={head.name} />
                        <Detail label="Email" value={head.email} />
                        <Detail label="Phone" value={head.phone} />
                    </div>
                </div>
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-[#0d0d0d] p-6">
                <h2 className="text-lg font-medium">
                    Organisation Status
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    {organisation.status === "active"
                        ? "This organisation currently has access to CivicConnect."
                        : "This organisation is currently inactive."}
                </p>

                <button
                    onClick={handleStatusChange}
                    disabled={updating}
                    className={`mt-6 rounded-lg px-5 py-3 text-sm font-medium transition disabled:opacity-50 ${
                        organisation.status === "active"
                            ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                            : "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                    }`}
                >
                    {updating
                        ? "Updating..."
                        : organisation.status === "active"
                            ? "Deactivate Organisation"
                            : "Activate Organisation"}
                </button>
            </div>
        </div>
    )
}

function Detail({ label, value }) {
    return (
        <div>
            <p className="text-xs text-gray-500">{label}</p>
            <p className="mt-1 text-gray-200">{value || "—"}</p>
        </div>
    )
}

export default OrganisationDetails