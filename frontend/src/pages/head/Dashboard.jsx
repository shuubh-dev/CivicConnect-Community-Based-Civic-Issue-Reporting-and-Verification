import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getHead, headLogout } from "../../api/auth.api"

const Dashboard = () => {
    const [head, setHead] = useState(null)
    const [loading, setLoading] = useState(true)
    const [loggingOut, setLoggingOut] = useState(false)
    const [error, setError] = useState("")

    const navigate = useNavigate()

    useEffect(() => {
        const fetchHead = async () => {
            try {
                const response = await getHead()
                setHead(response.user)
            } catch (error) {
                setError(error.response?.data?.message || "Failed to load profile")
            } finally {
                setLoading(false)
            }
        }

        fetchHead()
    }, [])

    const handleLogout = async () => {
        setLoggingOut(true)

        try {
            await headLogout()
            navigate("/login", { replace: true })
        } catch (error) {
            setError(error.response?.data?.message || "Logout failed")
            setLoggingOut(false)
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-black text-neutral-400">
                Loading dashboard...
            </div>
        )
    }

    if (error && !head) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-black text-red-400">
                {error}
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-black p-8 text-white">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold">
                        Welcome to CivicConnect
                    </h1>
                    <p className="mt-2 text-neutral-400">
                        Organisation Head Dashboard
                    </p>
                </div>

                <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="rounded-lg border border-white/15 px-5 py-2 text-sm text-white transition hover:bg-white/10 disabled:opacity-50"
                >
                    {loggingOut ? "Logging out..." : "Logout"}
                </button>
            </div>

            <div className="mt-10 max-w-xl rounded-xl border border-white/10 bg-[#0b0b0b] p-6">
                <h2 className="mb-6 text-xl font-semibold">
                    Head Profile
                </h2>

                <div className="space-y-4">
                    <div>
                        <p className="text-sm text-neutral-500">Name</p>
                        <p className="mt-1">{head?.name}</p>
                    </div>

                    <div>
                        <p className="text-sm text-neutral-500">Email</p>
                        <p className="mt-1">{head?.email}</p>
                    </div>

                    <div>
                        <p className="text-sm text-neutral-500">Phone</p>
                        <p className="mt-1">{head?.phone || "Not provided"}</p>
                    </div>

                    <div>
                        <p className="text-sm text-neutral-500">Organisation</p>
                        <p className="mt-1">
                            {head?.organisation?.name || "Organisation"}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Dashboard