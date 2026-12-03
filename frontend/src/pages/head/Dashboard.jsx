
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { getHead } from "../../api/auth.api"
import {
    getHeadDashboardStats,
    getAuthorityPerformance
} from "../../api/head.api"

const StatCard = ({ label, value, description }) => (
    <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-5">
        <p className="text-sm text-neutral-500">{label}</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight">
            {value ?? 0}
        </h2>
        <p className="mt-2 text-xs text-neutral-600">{description}</p>
    </div>
)

const Dashboard = () => {
    const [head, setHead] = useState(null)
    const [performance, setPerformance] = useState([])
    const [stats, setStats] = useState({})
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const [
                    headResponse,
                    statsResponse,
                    performanceResponse
                ] = await Promise.all([
                    getHead(),
                    getHeadDashboardStats(),
                    getAuthorityPerformance()
                ])

                setHead(headResponse.head)
                setStats(statsResponse.stats || {})
                setPerformance(performanceResponse.authorities || [])

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to load dashboard data"
                )
            } finally {
                setLoading(false)
            }
        }

        fetchDashboard()
    }, [])

    const organisationName = head?.organisation?.name || "Your Organisation"

    const authorities = stats.authorities || {}
    const complaints = stats.complaints || {}
    const tasks = stats.tasks || {}

    const totalCompletedTasks = tasks.completed || 0

    const overallCompletionRate =
        tasks.total > 0
            ? Math.round((totalCompletedTasks / tasks.total) * 100)
            : 0

    const taskSummary = [
        { label: "Completed", value: tasks.completed || 0 },
        { label: "In Progress", value: tasks.inProgress || 0 },
        { label: "Pending", value: tasks.pending || 0 },
        { label: "Overdue", value: tasks.overdue || 0 }
    ]

    const complaintSummary = [
        { label: "Published", value: complaints.published || 0 },
        { label: "Forwarded", value: complaints.forwarded || 0 }
    ]

    if (loading) {
        return (
            <div className="py-20 text-center text-sm text-neutral-500">
                Loading dashboard...
            </div>
        )
    }

    if (error) {
        return (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-sm text-red-400">
                {error}
            </div>
        )
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm text-neutral-500">
                        Organisation Overview
                    </p>

                    <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                        Welcome back, {head?.name}
                    </h1>

                    <p className="mt-2 text-sm text-neutral-500">
                        Here's what's happening in your organisation.
                    </p>
                </div>

                <div className="w-fit rounded-full border border-white/10 bg-[#111111] px-4 py-2 text-sm text-neutral-300">
                    {organisationName}
                </div>
            </section>

            {/* Main Statistics */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total Authorities"
                    value={authorities.total}
                    description="Departments in your organisation"
                />

                <StatCard
                    label="Total Complaints"
                    value={complaints.total}
                    description="Complaints reported to your organisation"
                />

                <StatCard
                    label="Total Tasks"
                    value={tasks.total}
                    description="Tasks across all authorities"
                />

                <StatCard
                    label="Completed Tasks"
                    value={tasks.completed}
                    description="Tasks completed by workers"
                />
            </section>

            {/* Performance and Tasks */}
            <section className="grid gap-5 xl:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-6 xl:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Authority Performance
                            </h2>
                            <p className="mt-1 text-sm text-neutral-500">
                                Compare task completion across departments.
                            </p>
                        </div>

                        <Link
                            to="/head/performance"
                            className="text-sm text-neutral-400 transition hover:text-white"
                        >
                            View performance →
                        </Link>
                    </div>

                    <div className="mt-7 space-y-6">
                        {performance.length === 0 ? (
                            <p className="py-12 text-center text-sm text-neutral-500">
                                No authorities available yet.
                            </p>
                        ) : (
                            performance.map((authority) => (
                                <div key={authority.authorityId}>
                                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <p className="text-sm font-medium">
                                                {authority.name}
                                            </p>
                                            <p className="mt-1 text-xs text-neutral-500">
                                                {authority.completedTasks} of{" "}
                                                {authority.totalTasks} tasks completed
                                            </p>
                                        </div>

                                        <span className="text-sm font-medium text-neutral-300">
                                            {authority.completionRate}%
                                        </span>
                                    </div>

                                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                                        <div
                                            className="h-full rounded-full bg-white transition-all"
                                            style={{
                                                width: `${Math.min(
                                                    100,
                                                    Math.max(0, authority.completionRate || 0)
                                                )}%`
                                            }}
                                        />
                                    </div>

                                    <p className="mt-2 text-xs text-neutral-600">
                                        {authority.totalComplaints} complaints ·{" "}
                                        {authority.pendingTasks} pending ·{" "}
                                        {authority.overdueTasks} overdue
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-6">
                    <h2 className="text-lg font-semibold">Task Summary</h2>
                    <p className="mt-1 text-sm text-neutral-500">
                        Current organisation-wide task status.
                    </p>

                    <div className="mt-6 space-y-4">
                        {taskSummary.map((item) => (
                            <div
                                key={item.label}
                                className="flex items-center justify-between border-b border-white/5 pb-4 last:border-0"
                            >
                                <span className="text-sm text-neutral-400">
                                    {item.label}
                                </span>

                                <span className="text-sm font-medium text-neutral-300">
                                    {item.value}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-5 border-t border-white/10 pt-5">
                        <div className="flex justify-between text-sm">
                            <span className="text-neutral-500">
                                Overall completion
                            </span>
                            <span className="font-medium">
                                {overallCompletionRate}%
                            </span>
                        </div>

                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                            <div
                                className="h-full rounded-full bg-white"
                                style={{ width: `${overallCompletionRate}%` }}
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Complaint Overview */}
            <section className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold">
                            Complaint Overview
                        </h2>
                        <p className="mt-1 text-sm text-neutral-500">
                            Organisation-wide complaint status.
                        </p>
                    </div>

                    <Link
                        to="/head/complaints"
                        className="text-sm text-neutral-400 transition hover:text-white"
                    >
                        View all complaints →
                    </Link>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {complaintSummary.map((item) => (
                        <div
                            key={item.label}
                            className="rounded-xl border border-white/5 bg-white/2 p-4"
                        >
                            <p className="text-sm text-neutral-500">
                                {item.label}
                            </p>
                            <p className="mt-2 text-2xl font-semibold">
                                {item.value}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Quick Actions */}
            <section className="grid gap-5 xl:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-6">
                    <h2 className="text-lg font-semibold">Quick Actions</h2>
                    <p className="mt-1 text-sm text-neutral-500">
                        Manage your organisation.
                    </p>

                    <div className="mt-6 space-y-3">
                        <Link
                            to="/head/authorities"
                            className="flex items-center justify-between rounded-xl border border-white/10 bg-white/3 p-4 transition hover:border-white/20 hover:bg-white/6"
                        >
                            <span className="text-sm font-medium">
                                Manage Authorities
                            </span>
                            <span className="text-lg text-neutral-400">→</span>
                        </Link>

                        <Link
                            to="/head/complaints"
                            className="flex items-center justify-between rounded-xl border border-white/10 bg-white/3 p-4 transition hover:border-white/20 hover:bg-white/6"
                        >
                            <span className="text-sm font-medium">
                                Review Complaints
                            </span>
                            <span className="text-lg text-neutral-400">→</span>
                        </Link>
                    </div>
                </div>

                {/* Head Profile */}
                <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-6">
                    <h2 className="text-lg font-semibold">Head Profile</h2>

                    <div className="mt-5 grid gap-5 sm:grid-cols-2">
                        <div>
                            <p className="text-xs text-neutral-500">Name</p>
                            <p className="mt-1 text-sm">
                                {head?.name || "—"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-neutral-500">Email</p>
                            <p className="mt-1 text-sm">
                                {head?.email || "—"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-neutral-500">Phone</p>
                            <p className="mt-1 text-sm">
                                {head?.phone || "Not provided"}
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default Dashboard
