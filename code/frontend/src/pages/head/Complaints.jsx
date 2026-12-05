
import { useEffect, useState } from "react"
import { getComplaints, getComplaintById } from "../../api/head.api"

function Complaints() {
    const [complaints, setComplaints] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const [status, setStatus] = useState("")
    const [search, setSearch] = useState("")

    const [selectedComplaint, setSelectedComplaint] = useState(null)
    const [detailsLoading, setDetailsLoading] = useState(false)

    const fetchComplaints = async () => {
        try {
            setLoading(true)
            setError("")

            const params = {}

            if (status) params.status = status
            if (search.trim()) params.search = search.trim()

            const data = await getComplaints(params)

            setComplaints(data.complaints || [])
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load complaints."
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchComplaints()
    }, [status])

    const handleSearch = (e) => {
        e.preventDefault()
        fetchComplaints()
    }

    const getStatusStyle = (value) => {
        const styles = {
            under_validation: "bg-yellow-500/10 text-yellow-400",
            published: "bg-blue-500/10 text-blue-400",
            forwarded: "bg-indigo-500/10 text-indigo-400",
            awaiting_verification: "bg-purple-500/10 text-purple-400",
            resolved: "bg-emerald-500/10 text-emerald-400",
            rejected: "bg-red-500/10 text-red-400",
            removed: "bg-gray-500/10 text-gray-400"
        }

        return styles[value] || "bg-white/10 text-gray-300"
    }

    const formatStatus = (value) => {
        return value
            ?.replaceAll("_", " ")
            ?.replace(/\b\w/g, (char) => char.toUpperCase()) || "Unknown"
    }

    const formatDate = (date) => {
        if (!date) return "N/A"

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        })
    }

    const openComplaint = async (id) => {
        try {
            setDetailsLoading(true)
            setSelectedComplaint(null)

            const data = await getComplaintById(id)

            setSelectedComplaint(data.complaint)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load complaint details."
            )
        } finally {
            setDetailsLoading(false)
        }
    }

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-3xl font-semibold">
                        Complaints
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Monitor all complaints submitted within your organisation.
                    </p>
                </div>

                <button
                    onClick={fetchComplaints}
                    disabled={loading}
                    className="rounded-xl border border-white/15 px-5 py-3 text-sm text-gray-300 hover:border-white/40 hover:text-white disabled:opacity-50"
                >
                    {loading ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {/* Filters */}
            <div className="rounded-2xl border border-white/10 bg-[#111] p-5">

                <form
                    onSubmit={handleSearch}
                    className="flex flex-col gap-3 md:flex-row"
                >
                    <input
                        type="text"
                        placeholder="Search complaints..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                    />

                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-xl border border-white/10 bg-black px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                    >
                        <option value="">All Statuses</option>
                        <option value="under_validation">Under Validation</option>
                        <option value="published">Published</option>
                        <option value="forwarded">Forwarded</option>
                        <option value="awaiting_verification">Awaiting Verification</option>
                        <option value="resolved">Resolved</option>
                        <option value="rejected">Rejected</option>
                        <option value="removed">Removed</option>
                    </select>

                    <button
                        type="submit"
                        className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-500"
                    >
                        Search
                    </button>
                </form>

            </div>

            {/* Error */}
            {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                </div>
            )}

            {/* Complaints List */}
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111]">

                {loading ? (
                    <div className="p-12 text-center text-gray-400">
                        Loading complaints...
                    </div>
                ) : complaints.length === 0 ? (
                    <div className="p-12 text-center text-gray-400">
                        No complaints found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-187.5 text-left">

                            <thead className="border-b border-white/10 bg-white/3">
                                <tr className="text-xs uppercase tracking-wider text-gray-500">
                                    <th className="px-6 py-4">Complaint</th>
                                    <th className="px-6 py-4">Authority</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Priority</th>
                                    <th className="px-6 py-4">Reported</th>
                                    <th className="px-6 py-4">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-white/10">
                                {complaints.map((complaint) => (
                                    <tr
                                        key={complaint._id}
                                        className="text-sm hover:bg-white/2"
                                    >
                                        <td className="px-6 py-5">
                                            <p className="font-medium text-white">
                                                {complaint.title || complaint.description?.slice(0, 55) || "Untitled complaint"}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                ID: {complaint._id}
                                            </p>
                                        </td>

                                        <td className="px-6 py-5 text-gray-300">
                                            {complaint.authority?.name || "Not assigned"}
                                        </td>

                                        <td className="px-6 py-5">
                                            <span className={`rounded-full px-3 py-1 text-xs ${getStatusStyle(complaint.status)}`}>
                                                {formatStatus(complaint.status)}
                                            </span>
                                        </td>

                                        <td className="px-6 py-5 capitalize text-gray-300">
                                            {complaint.priority || "N/A"}
                                        </td>

                                        <td className="px-6 py-5 text-gray-400">
                                            {formatDate(complaint.createdAt)}
                                        </td>

                                        <td className="px-6 py-5">
                                            <button
                                                onClick={() => openComplaint(complaint._id)}
                                                className="text-blue-400 hover:text-blue-300"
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

            {/* Complaint Details Modal */}
            {(detailsLoading || selectedComplaint) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">

                    <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111] p-6">

                        {detailsLoading ? (
                            <p className="py-10 text-center text-gray-400">
                                Loading complaint details...
                            </p>
                        ) : selectedComplaint && (
                            <>
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h2 className="text-xl font-semibold">
                                            Complaint Details
                                        </h2>

                                        <p className="mt-1 text-xs text-gray-500">
                                            {selectedComplaint._id}
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => setSelectedComplaint(null)}
                                        className="text-gray-400 hover:text-white"
                                    >
                                        ✕
                                    </button>
                                </div>

                                <div className="mt-6 space-y-5">

                                    <div>
                                        <p className="text-xs text-gray-500">Title</p>
                                        <p className="mt-1 text-white">
                                            {selectedComplaint.title || "Untitled complaint"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500">Description</p>
                                        <p className="mt-1 whitespace-pre-wrap text-sm text-gray-300">
                                            {selectedComplaint.description || "No description available."}
                                        </p>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">

                                        <div>
                                            <p className="text-xs text-gray-500">Status</p>
                                            <p className="mt-1 text-sm text-white">
                                                {formatStatus(selectedComplaint.status)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">Priority</p>
                                            <p className="mt-1 text-sm capitalize text-white">
                                                {selectedComplaint.priority || "N/A"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">Authority</p>
                                            <p className="mt-1 text-sm text-white">
                                                {selectedComplaint.authority?.name || "Not assigned"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">Reported On</p>
                                            <p className="mt-1 text-sm text-white">
                                                {formatDate(selectedComplaint.createdAt)}
                                            </p>
                                        </div>

                                    </div>

                                    {selectedComplaint.images?.length > 0 && (
                                        <div>
                                            <p className="mb-3 text-xs text-gray-500">
                                                Complaint Images
                                            </p>

                                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                                {selectedComplaint.images.map((image, index) => (
                                                    <img
                                                        key={index}
                                                        src={typeof image === "string" ? image : image.url}
                                                        alt={`Complaint ${index + 1}`}
                                                        className="h-32 w-full rounded-xl object-cover"
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                </div>
                            </>
                        )}

                    </div>
                </div>
            )}

        </div>
    )
}

export default Complaints
