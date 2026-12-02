import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getDashboardStats, getRevenueStats } from "../../api/admin.api"
import { getOrganisationRequests } from "../../api/organisationRequest.api"

const initialStats = [
    {
        title: "Total Organisations",
        key: "totalOrganisations",
        description: "All registered organisations"
    },
    {
        title: "Accepted Organisations",
        key: "acceptedRequests",
        description: "Successfully approved"
    },
    {
        title: "Rejected Organisations",
        key: "rejectedRequests",
        description: "Applications rejected"
    }
]

function Dashboard() {
    const navigate = useNavigate()

    const [stats, setStats] = useState(null)
    const [pendingRequests, setPendingRequests] = useState([])
    const [revenue, setRevenue] = useState(null)

    const [statsLoading, setStatsLoading] = useState(true)
    const [requestsLoading, setRequestsLoading] = useState(true)
    const [revenueLoading, setRevenueLoading] = useState(true)

    const [statsError, setStatsError] = useState("")
    const [requestsError, setRequestsError] = useState("")
    const [revenueError, setRevenueError] = useState("")

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await getDashboardStats()
                setStats(response.stats)
            } catch (error) {
                setStatsError("Failed to load dashboard statistics")
            } finally {
                setStatsLoading(false)
            }

            try {
                const response = await getOrganisationRequests({
                    status: "pending",
                    limit: 3
                })

                setPendingRequests(response.requests)
            } catch (error) {
                setRequestsError("Failed to load pending requests")
            } finally {
                setRequestsLoading(false)
            }

            try {
                const response = await getRevenueStats()
                setRevenue(response.stats)
            } catch (error) {
                setRevenueError("Failed to load revenue statistics")
            } finally {
                setRevenueLoading(false)
            }
        }

        fetchDashboardData()
    }, [])

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(amount)
    }

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        })
    }

    return (
        <div>
            <div>
                <h1 className="text-3xl font-semibold">
                    Dashboard Overview
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Welcome to CivicConnect Administration
                </p>
            </div>

            {statsError && (
                <p className="mt-6 text-sm text-red-400">
                    {statsError}
                </p>
            )}

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
                {initialStats.map((stat) => (
                    <div
                        key={stat.title}
                        className="rounded-xl border border-white/10 bg-[#0d0d0d] p-4"
                    >
                        <p className="text-sm text-gray-400">
                            {stat.title}
                        </p>

                        <h2 className="mt-4 text-4xl font-semibold">
                            {statsLoading
                                ? "..."
                                : stats
                                    ? stats[stat.key]
                                    : "--"}
                        </h2>

                        <p className="mt-3 text-xs text-gray-600">
                            {stat.description}
                        </p>
                    </div>
                ))}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">

                <div className="rounded-xl border border-white/10 bg-[#0d0d0d] p-5 lg:col-span-2">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-base font-medium">
                            Pending Requests
                        </h2>

                        <button
                            onClick={() => navigate("/admin/requests")}
                            className="text-xs text-gray-400 hover:text-white"
                        >
                            View All
                        </button>
                    </div>

                    {requestsLoading ? (
                        <p className="text-sm text-gray-500">
                            Loading requests...
                        </p>
                    ) : requestsError ? (
                        <p className="text-sm text-red-400">
                            {requestsError}
                        </p>
                    ) : pendingRequests.length === 0 ? (
                        <p className="text-sm text-gray-500">
                            No pending requests.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {pendingRequests.map((request) => (
                                <div
                                    key={request._id}
                                    className="flex items-center justify-between border-b border-white/5 pb-4 last:border-0 last:pb-0"
                                >
                                    <div>
                                        <p className="text-sm font-medium">
                                            {request.organisationName}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                            {request.organisationType}
                                        </p>
                                    </div>

                                    <p className="text-xs text-gray-500">
                                        {formatDate(request.createdAt)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0d0d0d] p-5">
                    <h2 className="text-base font-medium">
                        Revenue Summary
                    </h2>

                    {revenueLoading ? (
                        <p className="mt-6 text-sm text-gray-500">
                            Loading revenue...
                        </p>
                    ) : revenueError ? (
                        <p className="mt-6 text-sm text-red-400">
                            {revenueError}
                        </p>
                    ) : (
                        <>
                            <p className="mt-6 text-xs text-gray-500">
                                Total Revenue
                            </p>

                            <h3 className="mt-2 text-3xl font-semibold">
                                {formatCurrency(revenue.totalRevenue)}
                            </h3>

                            <div className="mt-6 border-t border-white/10 pt-4">
                                <div className="flex justify-between">
                                    <span className="text-xs text-gray-500">
                                        Transactions
                                    </span>

                                    <span className="text-sm">
                                        {revenue.totalTransactions}
                                    </span>
                                </div>

                                <div className="mt-4 flex justify-between">
                                    <span className="text-xs text-gray-500">
                                        Average Transaction
                                    </span>

                                    <span className="text-sm">
                                        {formatCurrency(revenue.averageRevenue)}
                                    </span>
                                </div>
                            </div>
                        </>
                    )}
                </div>

            </div>
        </div>
    )
}

export default Dashboard