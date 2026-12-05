import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getOrganisations } from "../../api/admin.api"

function Organisations() {
    const navigate = useNavigate()

    const [organisations, setOrganisations] = useState([])
    const [status, setStatus] = useState("")
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        const fetchOrganisations = async () => {
            setLoading(true)
            setError("")

            try {
                const params = {
                    page,
                    limit: 10
                }

                if (status) {
                    params.status = status
                }

                const response = await getOrganisations(params)

                setOrganisations(response.organisations)
                setTotalPages(response.totalPages)
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to load organisations"
                )
            } finally {
                setLoading(false)
            }
        }

        fetchOrganisations()
    }, [page, status])

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        })
    }

    const handleFilter = (value) => {
        setStatus(value)
        setPage(1)
    }

    return (
        <div>
            <div>
                <h1 className="text-3xl font-semibold">
                    Organisations
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Manage all registered organisations
                </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                <div className="flex gap-3">
                    {["", "active", "inactive"].map((value) => (
                        <button
                            key={value || "all"}
                            onClick={() => handleFilter(value)}
                            className={`rounded-lg border px-4 py-2 text-sm transition ${
                                status === value
                                    ? "border-white bg-white text-black"
                                    : "border-white/10 text-gray-400 hover:text-white"
                            }`}
                        >
                            {value
                                ? value.charAt(0).toUpperCase() + value.slice(1)
                                : "All"}
                        </button>
                    ))}
                </div>

                <p className="text-xs text-gray-500">
                    Page {page} of {totalPages}
                </p>
            </div>

            <div className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-[#0d0d0d]">
                {loading ? (
                    <p className="p-8 text-center text-sm text-gray-500">
                        Loading organisations...
                    </p>
                ) : error ? (
                    <p className="p-8 text-center text-sm text-red-400">
                        {error}
                    </p>
                ) : organisations.length === 0 ? (
                    <p className="p-8 text-center text-sm text-gray-500">
                        No organisations found.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-white/10 text-xs text-gray-500">
                                    <th className="px-5 py-4 font-medium">
                                        Organisation
                                    </th>
                                    <th className="px-5 py-4 font-medium">
                                        Location
                                    </th>
                                    <th className="px-5 py-4 font-medium">
                                        Registered
                                    </th>
                                    <th className="px-5 py-4 font-medium">
                                        Status
                                    </th>
                                    <th className="px-5 py-4 font-medium">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {organisations.map((organisation) => (
                                    <tr
                                        key={organisation._id}
                                        className="border-b border-white/5 text-sm last:border-0"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-medium">
                                                {organisation.name}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {organisation.type}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-gray-400">
                                            {[
                                                organisation.address?.city,
                                                organisation.address?.state
                                            ].filter(Boolean).join(", ") || "—"}
                                        </td>

                                        <td className="px-5 py-4 text-gray-400">
                                            {formatDate(organisation.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs ${
                                                    organisation.status === "active"
                                                        ? "bg-green-500/10 text-green-400"
                                                        : "bg-red-500/10 text-red-400"
                                                }`}
                                            >
                                                {organisation.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <button
                                                onClick={() =>
                                                    navigate(`/admin/organisations/${organisation._id}`)
                                                }
                                                className="text-xs text-gray-400 transition hover:text-white"
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="mt-6 flex justify-between">
                <button
                    onClick={() => setPage((current) => current - 1)}
                    disabled={page === 1 || loading}
                    className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-400 hover:text-white disabled:opacity-30"
                >
                    Previous
                </button>

                <button
                    onClick={() => setPage((current) => current + 1)}
                    disabled={page >= totalPages || loading}
                    className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-400 hover:text-white disabled:opacity-30"
                >
                    Next
                </button>
            </div>
        </div>
    )
}

export default Organisations