
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { getHead } from "../../api/auth.api"

const StatCard = ({ label, value, description }) => {
    return (
        <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-5">
            <p className="text-sm text-neutral-500">{label}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                {value}
            </h2>
            <p className="mt-2 text-xs text-neutral-600">{description}</p>
        </div>
    )
}

const Dashboard = () => {
    const [head, setHead] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        const fetchHead = async () => {
            try {
                const response = await getHead()
                setHead(response.user)
            } catch (error) {
                setError(error.response?.data?.message || "Failed to load dashboard")
            } finally {
                setLoading(false)
            }
        }

        fetchHead()
    }, [])

    const organisationName =
        typeof head?.organisation === "object"
            ? head.organisation?.name
            : null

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
                    {organisationName || "Your Organisation"}
                </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total Authorities"
                    value="—"
                    description="Departments in your organisation"
                />
                <StatCard
                    label="Total Supervisors"
                    value="—"
                    description="Assigned authority supervisors"
                />
                <StatCard
                    label="Total Workers"
                    value="—"
                    description="Workers across all authorities"
                />
                <StatCard
                    label="Total Tasks"
                    value="—"
                    description="Tasks assigned to authorities"
                />
            </section>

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

                    <div className="mt-8 flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 text-center">
                        <p className="text-sm text-neutral-400">
                            Performance data will appear here
                        </p>
                        <p className="mt-2 text-xs text-neutral-600">
                            Once authorities and task records are available.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-6">
                    <h2 className="text-lg font-semibold">Task Summary</h2>
                    <p className="mt-1 text-sm text-neutral-500">
                        Current organisation-wide task status.
                    </p>

                    <div className="mt-6 space-y-5">
                        {[
                            "Completed",
                            "In Progress",
                            "Pending",
                            "Overdue"
                        ].map((item) => (
                            <div
                                key={item}
                                className="flex items-center justify-between border-b border-white/5 pb-4 last:border-0"
                            >
                                <span className="text-sm text-neutral-400">
                                    {item}
                                </span>
                                <span className="text-sm font-medium text-neutral-300">
                                    —
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="grid gap-5 xl:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-6 xl:col-span-2">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Recent Escalated Complaints
                            </h2>
                            <p className="mt-1 text-sm text-neutral-500">
                                Complaints raised against authorities.
                            </p>
                        </div>

                        <Link
                            to="/head/complaints"
                            className="shrink-0 text-sm text-neutral-400 transition hover:text-white"
                        >
                            View all →
                        </Link>
                    </div>

                    <div className="mt-6 flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 text-center">
                        <p className="text-sm text-neutral-400">
                            No complaint data available yet
                        </p>
                        <p className="mt-2 text-xs text-neutral-600">
                            Escalated authority complaints will appear here.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-6">
                    <h2 className="text-lg font-semibold">Quick Actions</h2>
                    <p className="mt-1 text-sm text-neutral-500">
                        Manage your organisation.
                    </p>

                    <div className="mt-6 space-y-3">
                        <Link
                            to="/head/authorities"
                            className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/20 hover:bg-white/[0.06]"
                        >
                            <span className="text-sm font-medium">
                                Add Authority
                            </span>
                            <span className="text-lg text-neutral-400">+</span>
                        </Link>

                        <Link
                            to="/head/authorities"
                            className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/20 hover:bg-white/[0.06]"
                        >
                            <span className="text-sm font-medium">
                                Manage Supervisors
                            </span>
                            <span className="text-lg text-neutral-400">→</span>
                        </Link>

                        <Link
                            to="/head/complaints"
                            className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/20 hover:bg-white/[0.06]"
                        >
                            <span className="text-sm font-medium">
                                Review Complaints
                            </span>
                            <span className="text-lg text-neutral-400">→</span>
                        </Link>
                    </div>
                </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-6">
                <h2 className="text-lg font-semibold">Head Profile</h2>

                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                        <p className="text-xs text-neutral-500">Name</p>
                        <p className="mt-1 text-sm">{head?.name}</p>
                    </div>
                    <div>
                        <p className="text-xs text-neutral-500">Email</p>
                        <p className="mt-1 text-sm">{head?.email}</p>
                    </div>
                    <div>
                        <p className="text-xs text-neutral-500">Phone</p>
                        <p className="mt-1 text-sm">
                            {head?.phone || "Not provided"}
                        </p>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default Dashboard
