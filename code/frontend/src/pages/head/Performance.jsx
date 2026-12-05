
import { useEffect, useState } from "react"
import { getAuthorityPerformance } from "../../api/head.api"

function Performance() {
    const [authorities, setAuthorities] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const fetchPerformance = async () => {
        try {
            setLoading(true)
            setError("")

            const data = await getAuthorityPerformance()
            setAuthorities(data.authorities || [])
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load authority performance."
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchPerformance()
    }, [])

    // Summary calculations
    const totalAuthorities = authorities.length

    const totalComplaints = authorities.reduce(
        (sum, authority) => sum + (authority.totalComplaints || 0),
        0
    )

    const totalTasks = authorities.reduce(
        (sum, authority) => sum + (authority.totalTasks || 0),
        0
    )

    const completedTasks = authorities.reduce(
        (sum, authority) => sum + (authority.completedTasks || 0),
        0
    )

    const pendingTasks = authorities.reduce(
        (sum, authority) => sum + (authority.pendingTasks || 0),
        0
    )

    const overdueTasks = authorities.reduce(
        (sum, authority) => sum + (authority.overdueTasks || 0),
        0
    )

    const overallCompletionRate = totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0

    const getProgressColor = (rate) => {
        if (rate >= 75) return "bg-emerald-500"
        if (rate >= 40) return "bg-yellow-500"
        return "bg-red-500"
    }

    const getRateStyle = (rate) => {
        if (rate >= 75) return "text-emerald-400"
        if (rate >= 40) return "text-yellow-400"
        return "text-red-400"
    }

    const summaryCards = [
        {
            title: "Total Authorities",
            value: totalAuthorities,
            color: "text-white"
        },
        {
            title: "Total Complaints",
            value: totalComplaints,
            color: "text-blue-400"
        },
        {
            title: "Total Tasks",
            value: totalTasks,
            color: "text-white"
        },
        {
            title: "Completed Tasks",
            value: completedTasks,
            color: "text-emerald-400"
        },
        {
            title: "Pending Tasks",
            value: pendingTasks,
            color: "text-yellow-400"
        },
        {
            title: "Overdue Tasks",
            value: overdueTasks,
            color: "text-red-400"
        }
    ]

    return (
        <div className="space-y-8">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-3xl font-semibold">
                        Performance
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Monitor authority performance and task completion.
                    </p>
                </div>

                <button
                    onClick={fetchPerformance}
                    disabled={loading}
                    className="rounded-xl border border-white/15 px-5 py-3 text-sm text-gray-300 transition hover:border-white/40 hover:text-white disabled:opacity-50"
                >
                    {loading ? "Refreshing..." : "Refresh Data"}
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
                    Loading performance data...
                </div>
            ) : (
                <>

                    {/* Summary Cards */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                        {summaryCards.map((card) => (
                            <div
                                key={card.title}
                                className="rounded-2xl border border-white/10 bg-[#111] p-5"
                            >
                                <p className="text-sm text-gray-400">
                                    {card.title}
                                </p>

                                <p className={`mt-3 text-3xl font-semibold ${card.color}`}>
                                    {card.value}
                                </p>
                            </div>
                        ))}

                    </div>

                    {/* Overall Completion */}
                    <div className="rounded-2xl border border-white/10 bg-[#111] p-6">

                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                            <div>
                                <h2 className="text-lg font-medium">
                                    Overall Task Completion
                                </h2>

                                <p className="mt-1 text-sm text-gray-400">
                                    Completed tasks compared with all assigned tasks.
                                </p>
                            </div>

                            <p className={`text-3xl font-semibold ${getRateStyle(overallCompletionRate)}`}>
                                {overallCompletionRate}%
                            </p>

                        </div>

                        <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/10">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${getProgressColor(overallCompletionRate)}`}
                                style={{
                                    width: `${overallCompletionRate}%`
                                }}
                            />
                        </div>

                        <p className="mt-3 text-xs text-gray-500">
                            {completedTasks} completed out of {totalTasks} tasks
                        </p>

                    </div>

                    {/* Authority Performance */}
                    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111]">

                        <div className="border-b border-white/10 px-6 py-5">
                            <h2 className="text-lg font-medium">
                                Authority-wise Performance
                            </h2>

                            <p className="mt-1 text-sm text-gray-400">
                                Compare the performance of each authority.
                            </p>
                        </div>

                        {authorities.length === 0 ? (
                            <div className="p-12 text-center">

                                <p className="font-medium">
                                    No authority data available
                                </p>

                                <p className="mt-2 text-sm text-gray-400">
                                    Performance information will appear when authorities are available.
                                </p>

                            </div>
                        ) : (

                            <div className="divide-y divide-white/10">

                                {authorities.map((authority) => (

                                    <div
                                        key={authority.authorityId}
                                        className="space-y-5 p-6"
                                    >

                                        {/* Authority Name */}
                                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                                            <div>
                                                <h3 className="font-medium">
                                                    {authority.name}
                                                </h3>

                                                <span className={`mt-2 inline-block rounded-full border px-2.5 py-1 text-xs capitalize ${
                                                    authority.status === "active"
                                                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                                                        : "border-gray-500/20 bg-gray-500/10 text-gray-400"
                                                }`}>
                                                    {authority.status || "unknown"}
                                                </span>
                                            </div>

                                            <div className="sm:text-right">
                                                <p className={`text-2xl font-semibold ${getRateStyle(authority.completionRate || 0)}`}>
                                                    {authority.completionRate || 0}%
                                                </p>

                                                <p className="text-xs text-gray-500">
                                                    Completion rate
                                                </p>
                                            </div>

                                        </div>

                                        {/* Progress */}
                                        <div className="h-2 overflow-hidden rounded-full bg-white/10">
                                            <div
                                                className={`h-full rounded-full ${getProgressColor(authority.completionRate || 0)}`}
                                                style={{
                                                    width: `${Math.min(100, Math.max(0, authority.completionRate || 0))}%`
                                                }}
                                            />
                                        </div>

                                        {/* Metrics */}
                                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">

                                            <div>
                                                <p className="text-xs text-gray-500">
                                                    Complaints
                                                </p>

                                                <p className="mt-1 text-lg font-medium">
                                                    {authority.totalComplaints || 0}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-gray-500">
                                                    Total Tasks
                                                </p>

                                                <p className="mt-1 text-lg font-medium">
                                                    {authority.totalTasks || 0}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-gray-500">
                                                    Completed
                                                </p>

                                                <p className="mt-1 text-lg font-medium text-emerald-400">
                                                    {authority.completedTasks || 0}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-gray-500">
                                                    Pending
                                                </p>

                                                <p className="mt-1 text-lg font-medium text-yellow-400">
                                                    {authority.pendingTasks || 0}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-gray-500">
                                                    Overdue
                                                </p>

                                                <p className="mt-1 text-lg font-medium text-red-400">
                                                    {authority.overdueTasks || 0}
                                                </p>
                                            </div>

                                        </div>

                                    </div>

                                ))}

                            </div>

                        )}

                    </div>

                </>
            )}

        </div>
    )
}

export default Performance
