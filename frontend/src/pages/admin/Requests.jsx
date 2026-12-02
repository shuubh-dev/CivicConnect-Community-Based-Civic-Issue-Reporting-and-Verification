
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getOrganisationRequests } from "../../api/organisationRequest.api"

function Requests() {
    const navigate = useNavigate()

    const [requests, setRequests] = useState([])
    const [status, setStatus] = useState("all")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        const fetchRequests = async () => {
            setLoading(true)
            setError("")

            try {
                const params = status === "all" ? {} : { status }
                const data = await getOrganisationRequests(params)

                setRequests(data.requests || [])
            } catch (error) {
                console.error("Failed to fetch requests:", error)
                setError(
                    error.response?.data?.message ||
                    "Failed to fetch organisation requests."
                )
            } finally {
                setLoading(false)
            }
        }

        fetchRequests()
    }, [status])

    const filters = ["all", "pending", "accepted", "rejected"]

    return (
        <div>
            <h1 className="text-3xl font-semibold">
                Organisation Requests
            </h1>

            <p className="mt-2 text-sm text-gray-500">
                Manage organisation registration applications
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
                {filters.map((filter) => (
                    <button
                        key={filter}
                        onClick={() => setStatus(filter)}
                        className={`rounded-lg border px-4 py-2 text-sm capitalize transition ${
                            status === filter
                                ? "border-white/30 bg-white text-black"
                                : "border-white/10 text-gray-400 hover:border-white/30 hover:text-white"
                        }`}
                    >
                        {filter}
                    </button>
                ))}
            </div>

            <div className="mt-6 overflow-x-auto rounded-xl border border-white/10 bg-[#0d0d0d]">
                <table className="w-full text-left">
                    <thead className="border-b border-white/10 text-xs text-gray-500">
                        <tr>
                            <th className="px-5 py-4 font-medium">Organisation</th>
                            <th className="px-5 py-4 font-medium">Type</th>
                            <th className="px-5 py-4 font-medium">Head</th>
                            <th className="px-5 py-4 font-medium">Date</th>
                            <th className="px-5 py-4 font-medium">Status</th>
                            <th className="px-5 py-4 font-medium">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-white/5">
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="px-5 py-10 text-center text-sm text-gray-500">
                                    Loading requests...
                                </td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td colSpan="6" className="px-5 py-10 text-center text-sm text-red-400">
                                    {error}
                                </td>
                            </tr>
                        ) : requests.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="px-5 py-10 text-center text-sm text-gray-500">
                                    No requests found
                                </td>
                            </tr>
                        ) : (
                            requests.map((request) => (
                                <tr key={request._id} className="hover:bg-white/[0.02]">
                                    <td className="px-5 py-4 text-sm">
                                        {request.organisationName}
                                    </td>

                                    <td className="px-5 py-4 text-sm text-gray-400 capitalize">
                                        {request.organisationType}
                                    </td>

                                    <td className="px-5 py-4 text-sm text-gray-400">
                                        {request.headDetails?.name}
                                    </td>

                                    <td className="px-5 py-4 text-sm text-gray-400">
                                        {new Date(request.createdAt).toLocaleDateString("en-IN")}
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className="rounded-full border border-white/10 px-3 py-1 text-xs capitalize text-gray-300">
                                            {request.status}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <button
                                            onClick={() => navigate(`/admin/requests/${request._id}`)}
                                            className="text-xs text-gray-400 transition hover:text-white"
                                        >
                                            View Details →
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default Requests
