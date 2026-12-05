
import { useEffect, useState } from "react"

import {
    getComplaintStats,
    getTaskStats,
    getAuthorityPerformance
} from "../../api/head.api"

function Reports() {
    const [complaintStats, setComplaintStats] = useState(null)
    const [taskStats, setTaskStats] = useState(null)
    const [authorities, setAuthorities] = useState([])

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const fetchReports = async () => {
        try {
            setLoading(true)
            setError("")

            const [complaints, tasks, performance] = await Promise.all([
                getComplaintStats(),
                getTaskStats(),
                getAuthorityPerformance()
            ])

            setComplaintStats(complaints.stats)
            setTaskStats(tasks.stats)
            setAuthorities(performance.authorities || [])

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load organisation reports."
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchReports()
    }, [])

    const complaintItems = [
        { label: "Under Validation", key: "underValidation", color: "bg-yellow-500" },
        { label: "Published", key: "published", color: "bg-blue-500" },
        { label: "Forwarded", key: "forwarded", color: "bg-indigo-500" },
        { label: "Awaiting Verification", key: "awaitingVerification", color: "bg-purple-500" },
        { label: "Resolved", key: "resolved", color: "bg-emerald-500" },
        { label: "Rejected", key: "rejected", color: "bg-red-500" },
        { label: "Removed", key: "removed", color: "bg-gray-500" }
    ]

    const taskItems = [
        { label: "Assigned", key: "assigned", color: "bg-blue-500" },
        { label: "Acknowledged", key: "acknowledged", color: "bg-cyan-500" },
        { label: "In Progress", key: "inProgress", color: "bg-indigo-500" },
        { label: "Submitted", key: "submitted", color: "bg-purple-500" },
        { label: "Rejected", key: "rejected", color: "bg-red-500" },
        { label: "Completed", key: "completed", color: "bg-emerald-500" },
        { label: "Overdue", key: "overdue", color: "bg-orange-500" },
        { label: "Cancelled", key: "cancelled", color: "bg-gray-500" }
    ]

    const getPercentage = (value, total) => {
        if (!total) return 0
        return Math.round((value / total) * 100)
    }

    const getCompletionRate = (authority) => {
        return Math.min(
            100,
            Math.max(0, authority.completionRate || 0)
        )
    }

    const getProgressColor = (rate) => {
        if (rate >= 75) return "bg-emerald-500"
        if (rate >= 40) return "bg-yellow-500"
        return "bg-red-500"
    }

    const renderBreakdown = (items, stats, total) => (
        <div className="space-y-5">
            {items.map((item) => {
                const value = stats?.[item.key] || 0
                const percentage = getPercentage(value, total)

                return (
                    <div key={item.key}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                            <span className="text-sm text-gray-300">
                                {item.label}
                            </span>

                            <span className="text-sm text-gray-400">
                                {value}
                                <span className="ml-2 text-xs text-gray-600">
                                    {percentage}%
                                </span>
                            </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-white/10">
                            <div
                                className={`h-full rounded-full transition-all ${item.color}`}
                                style={{ width: `${percentage}%` }}
                            />
                        </div>
                    </div>
                )
            })}
        </div>
    )

    return (
        <div className="space-y-8">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-3xl font-semibold">
                        Organisation Reports
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Overview of complaints, tasks and authority performance.
                    </p>
                </div>

                <button
                    onClick={fetchReports}
                    disabled={loading}
                    className="rounded-xl border border-white/15 px-5 py-3 text-sm text-gray-300 transition hover:border-white/40 hover:text-white disabled:opacity-50"
                >
                    {loading ? "Refreshing..." : "Refresh Reports"}
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="rounded-2xl border border-white/10 bg-[#111] p-12 text-center text-gray-400">
                    Loading organisation reports...
                </div>
            ) : (
                <>

                    {/* Complaint Summary */}
                    <section className="space-y-4">

                        <div>
                            <h2 className="text-xl font-semibold">
                                Complaint Report
                            </h2>

                            <p className="mt-1 text-sm text-gray-400">
                                Organisation-wide complaint statistics.
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                            <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                                <p className="text-sm text-gray-400">
                                    Total Complaints
                                </p>

                                <p className="mt-3 text-3xl font-semibold">
                                    {complaintStats?.totalComplaints || 0}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                                <p className="text-sm text-gray-400">
                                    Published
                                </p>

                                <p className="mt-3 text-3xl font-semibold text-blue-400">
                                    {complaintStats?.published || 0}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                                <p className="text-sm text-gray-400">
                                    Awaiting Verification
                                </p>

                                <p className="mt-3 text-3xl font-semibold text-purple-400">
                                    {complaintStats?.awaitingVerification || 0}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                                <p className="text-sm text-gray-400">
                                    Resolved
                                </p>

                                <p className="mt-3 text-3xl font-semibold text-emerald-400">
                                    {complaintStats?.resolved || 0}
                                </p>
                            </div>

                        </div>

                        <div className="rounded-2xl border border-white/10 bg-[#111] p-6">

                            <h3 className="mb-6 font-medium">
                                Complaint Status Breakdown
                            </h3>

                            {renderBreakdown(
                                complaintItems,
                                complaintStats,
                                complaintStats?.totalComplaints || 0
                            )}

                        </div>

                    </section>

                    {/* Task Summary */}
                    <section className="space-y-4">

                        <div>
                            <h2 className="text-xl font-semibold">
                                Task Report
                            </h2>

                            <p className="mt-1 text-sm text-gray-400">
                                Organisation-wide task distribution and progress.
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                            <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                                <p className="text-sm text-gray-400">
                                    Total Tasks
                                </p>

                                <p className="mt-3 text-3xl font-semibold">
                                    {taskStats?.totalTasks || 0}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                                <p className="text-sm text-gray-400">
                                    Completed
                                </p>

                                <p className="mt-3 text-3xl font-semibold text-emerald-400">
                                    {taskStats?.completed || 0}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                                <p className="text-sm text-gray-400">
                                    In Progress
                                </p>

                                <p className="mt-3 text-3xl font-semibold text-indigo-400">
                                    {taskStats?.inProgress || 0}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                                <p className="text-sm text-gray-400">
                                    Overdue
                                </p>

                                <p className="mt-3 text-3xl font-semibold text-red-400">
                                    {taskStats?.overdue || 0}
                                </p>
                            </div>

                        </div>

                        <div className="rounded-2xl border border-white/10 bg-[#111] p-6">

                            <h3 className="mb-6 font-medium">
                                Task Status Breakdown
                            </h3>

                            {renderBreakdown(
                                taskItems,
                                taskStats,
                                taskStats?.totalTasks || 0
                            )}

                        </div>

                    </section>

                    {/* Authority Performance */}
                    <section className="space-y-4">

                        <div>
                            <h2 className="text-xl font-semibold">
                                Authority Performance Report
                            </h2>

                            <p className="mt-1 text-sm text-gray-400">
                                Compare task completion across authorities.
                            </p>
                        </div>

                        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111]">

                            {authorities.length === 0 ? (
                                <div className="p-10 text-center text-sm text-gray-400">
                                    No authority performance data available.
                                </div>
                            ) : (

                                <div className="divide-y divide-white/10">

                                    {authorities.map((authority) => {
                                        const rate = getCompletionRate(authority)

                                        return (
                                            <div
                                                key={authority.authorityId}
                                                className="space-y-4 p-6"
                                            >

                                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                                                    <div>
                                                        <h3 className="font-medium">
                                                            {authority.name}
                                                        </h3>

                                                        <p className="mt-1 text-xs capitalize text-gray-500">
                                                            {authority.status}
                                                        </p>
                                                    </div>

                                                    <div className="sm:text-right">
                                                        <p className="text-xl font-semibold">
                                                            {rate}%
                                                        </p>

                                                        <p className="text-xs text-gray-500">
                                                            Completion rate
                                                        </p>
                                                    </div>

                                                </div>

                                                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                                                    <div
                                                        className={`h-full rounded-full ${getProgressColor(rate)}`}
                                                        style={{ width: `${rate}%` }}
                                                    />
                                                </div>

                                                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                                                    <div>
                                                        <p className="text-xs text-gray-500">
                                                            Complaints
                                                        </p>

                                                        <p className="mt-1 font-medium">
                                                            {authority.totalComplaints || 0}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="text-xs text-gray-500">
                                                            Total Tasks
                                                        </p>

                                                        <p className="mt-1 font-medium">
                                                            {authority.totalTasks || 0}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="text-xs text-gray-500">
                                                            Completed Tasks
                                                        </p>

                                                        <p className="mt-1 font-medium text-emerald-400">
                                                            {authority.completedTasks || 0}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="text-xs text-gray-500">
                                                            Overdue Tasks
                                                        </p>

                                                        <p className="mt-1 font-medium text-red-400">
                                                            {authority.overdueTasks || 0}
                                                        </p>
                                                    </div>

                                                </div>

                                            </div>
                                        )
                                    })}

                                </div>

                            )}

                        </div>

                    </section>

                </>
            )}

        </div>
    )
}

export default Reports
