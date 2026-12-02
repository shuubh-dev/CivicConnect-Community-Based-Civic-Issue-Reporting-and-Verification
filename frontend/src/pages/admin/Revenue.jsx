import { useEffect, useState } from "react"
import {
    getRevenueStats,
    getRevenueTransactions
} from "../../api/admin.api"

function Revenue() {
    const [stats, setStats] = useState(null)
    const [transactions, setTransactions] = useState([])

    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)

    const [statsLoading, setStatsLoading] = useState(true)
    const [transactionsLoading, setTransactionsLoading] = useState(true)

    const [statsError, setStatsError] = useState("")
    const [transactionsError, setTransactionsError] = useState("")

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await getRevenueStats()
                setStats(response.stats)
            } catch (error) {
                setStatsError("Failed to load revenue statistics")
            } finally {
                setStatsLoading(false)
            }
        }

        fetchStats()
    }, [])

    useEffect(() => {
        const fetchTransactions = async () => {
            setTransactionsLoading(true)
            setTransactionsError("")

            try {
                const response = await getRevenueTransactions({
                    page,
                    limit: 10
                })

                setTransactions(response.transactions)
                setTotalPages(response.totalPages)
            } catch (error) {
                setTransactionsError("Failed to load transactions")
            } finally {
                setTransactionsLoading(false)
            }
        }

        fetchTransactions()
    }, [page])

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
            <h1 className="text-3xl font-semibold">
                Revenue
            </h1>

            <p className="mt-2 text-sm text-gray-500">
                Overview of CivicConnect revenue and transactions
            </p>

            {statsError && (
                <p className="mt-6 text-sm text-red-400">
                    {statsError}
                </p>
            )}

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#0d0d0d] p-5">
                    <p className="text-sm text-gray-400">
                        Total Revenue
                    </p>

                    <h2 className="mt-4 text-3xl font-semibold">
                        {statsLoading
                            ? "..."
                            : stats
                                ? formatCurrency(stats.totalRevenue)
                                : "--"}
                    </h2>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0d0d0d] p-5">
                    <p className="text-sm text-gray-400">
                        Transactions
                    </p>

                    <h2 className="mt-4 text-3xl font-semibold">
                        {statsLoading
                            ? "..."
                            : stats
                                ? stats.totalTransactions
                                : "--"}
                    </h2>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0d0d0d] p-5">
                    <p className="text-sm text-gray-400">
                        Average Transaction
                    </p>

                    <h2 className="mt-4 text-3xl font-semibold">
                        {statsLoading
                            ? "..."
                            : stats
                                ? formatCurrency(stats.averageRevenue)
                                : "--"}
                    </h2>
                </div>
            </div>

            <div className="mt-10 rounded-xl border border-white/10 bg-[#0d0d0d] p-5">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-medium">
                            Transaction History
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            All organisation approval transactions
                        </p>
                    </div>

                    <p className="text-xs text-gray-500">
                        Page {page} of {totalPages}
                    </p>
                </div>

                {transactionsError && (
                    <p className="text-sm text-red-400">
                        {transactionsError}
                    </p>
                )}

                {transactionsLoading ? (
                    <p className="py-8 text-center text-sm text-gray-500">
                        Loading transactions...
                    </p>
                ) : transactions.length === 0 ? (
                    <p className="py-8 text-center text-sm text-gray-500">
                        No transactions found.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-white/10 text-xs text-gray-500">
                                    <th className="px-4 py-4 font-medium">
                                        Organisation
                                    </th>
                                    <th className="px-4 py-4 font-medium">
                                        Type
                                    </th>
                                    <th className="px-4 py-4 font-medium">
                                        Amount
                                    </th>
                                    <th className="px-4 py-4 font-medium">
                                        Status
                                    </th>
                                    <th className="px-4 py-4 font-medium">
                                        Date
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {transactions.map((transaction) => (
                                    <tr
                                        key={transaction._id}
                                        className="border-b border-white/5 text-sm last:border-0"
                                    >
                                        <td className="px-4 py-4">
                                            <p className="font-medium">
                                                {transaction.organisation?.name || "Organisation unavailable"}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {transaction.organisation?.type || "—"}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4 text-gray-400">
                                            {transaction.type}
                                        </td>

                                        <td className="px-4 py-4 font-medium">
                                            {formatCurrency(transaction.amount)}
                                        </td>

                                        <td className="px-4 py-4">
                                            <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                                                {transaction.status}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4 text-gray-400">
                                            {formatDate(transaction.createdAt)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="mt-6 flex items-center justify-between">
                    <button
                        onClick={() => setPage((current) => current - 1)}
                        disabled={page === 1 || transactionsLoading}
                        className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-400 transition hover:border-white/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                        Previous
                    </button>

                    <span className="text-xs text-gray-500">
                        {page} / {totalPages}
                    </span>

                    <button
                        onClick={() => setPage((current) => current + 1)}
                        disabled={page >= totalPages || transactionsLoading}
                        className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-400 transition hover:border-white/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Revenue