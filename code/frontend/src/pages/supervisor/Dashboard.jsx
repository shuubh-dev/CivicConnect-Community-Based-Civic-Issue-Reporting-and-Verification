
import { useEffect, useState } from "react"
import {
    getSupervisor,
    getSupervisorDashboardStats
} from "../../api/supervisor.api"

const StatCard = ({ label, value, description }) => (
    <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-5">
        <p className="text-sm text-neutral-500">{label}</p>

        <h2 className="mt-3 text-3xl font-semibold tracking-tight">
            {value ?? 0}
        </h2>

        <p className="mt-2 text-xs text-neutral-600">
            {description}
        </p>
    </div>
)

const Dashboard = () => {
    const [supervisor, setSupervisor] = useState(null)
    const [organisation, setOrganisation] = useState(null)
    const [authority, setAuthority] = useState(null)
    const [stats, setStats] = useState({})
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const [
                    supervisorResponse,
                    statsResponse
                ] = await Promise.all([
                    getSupervisor(),
                    getSupervisorDashboardStats()
                ])

                setSupervisor(supervisorResponse.supervisor)
                setOrganisation(supervisorResponse.organisation)
                setAuthority(supervisorResponse.authority)
                setStats(statsResponse.stats || {})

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

    const taskSummary = [
        {
            label: "Awaiting Acknowledgement",
            value: stats.awaitingAcknowledgement
        },
        {
            label: "In Progress",
            value: stats.inProgress
        },
        {
            label: "Pending Evidence Review",
            value: stats.pendingEvidenceReview
        },
        {
            label: "Completed",
            value: stats.completed
        },
        {
            label: "Overdue",
            value: stats.overdue
        }
    ]

    return (
        <div className="space-y-8">

            {/* Header */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm text-neutral-500">
                        Authority Overview
                    </p>

                    <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                        Welcome back, {supervisor?.name}
                    </h1>

                    <p className="mt-2 text-sm text-neutral-500">
                        Here's what's happening in your department.
                    </p>
                </div>

                <div className="w-fit rounded-full border border-white/10 bg-[#111111] px-4 py-2 text-sm text-neutral-300">
                    {authority?.name || "Your Authority"}
                </div>
            </section>

            {/* Main Statistics */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                    label="Total Workers"
                    value={stats.totalWorkers}
                    description="Active workers in your department"
                />

                <StatCard
                    label="Total Complaints"
                    value={stats.totalComplaints}
                    description="Complaints assigned to your department"
                />

                <StatCard
                    label="Completed Tasks"
                    value={stats.completed}
                    description="Tasks successfully completed"
                />
            </section>

            {/* Task Statistics */}
            <section className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-6">
                <div>
                    <h2 className="text-lg font-semibold">
                        Task Overview
                    </h2>

                    <p className="mt-1 text-sm text-neutral-500">
                        Current status of tasks in your department.
                    </p>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {taskSummary.map((item) => (
                        <div
                            key={item.label}
                            className="rounded-xl border border-white/5 bg-white/2 p-4"
                        >
                            <p className="text-sm text-neutral-500">
                                {item.label}
                            </p>

                            <p className="mt-2 text-2xl font-semibold">
                                {item.value ?? 0}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Profile */}
            <section className="grid gap-5 xl:grid-cols-2">

                <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-6">
                    <h2 className="text-lg font-semibold">
                        Supervisor Profile
                    </h2>

                    <div className="mt-5 grid gap-5 sm:grid-cols-2">
                        <div>
                            <p className="text-xs text-neutral-500">
                                Name
                            </p>
                            <p className="mt-1 text-sm">
                                {supervisor?.name || "—"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-neutral-500">
                                Email
                            </p>
                            <p className="mt-1 text-sm">
                                {supervisor?.email || "—"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-neutral-500">
                                Phone
                            </p>
                            <p className="mt-1 text-sm">
                                {supervisor?.phone || "Not provided"}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-6">
                    <h2 className="text-lg font-semibold">
                        Department Information
                    </h2>

                    <div className="mt-5 space-y-5">
                        <div>
                            <p className="text-xs text-neutral-500">
                                Authority
                            </p>
                            <p className="mt-1 text-sm">
                                {authority?.name || "—"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-neutral-500">
                                Organisation
                            </p>
                            <p className="mt-1 text-sm">
                                {organisation?.name || "—"}
                            </p>
                        </div>
                    </div>
                </div>

            </section>
        </div>
    )
}

export default Dashboard
