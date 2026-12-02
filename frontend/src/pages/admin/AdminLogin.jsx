import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { adminLogin } from "../../api/auth.api"

function AdminLogin() {
    const navigate = useNavigate()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()

        setLoading(true)
        setError("")

        try {
            await adminLogin({ email, password })
            navigate("/admin", { replace: true })
        } catch (error) {
            setError(
                error.response?.data?.message || "Login failed. Please try again."
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-black px-4 text-white">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111] p-8"
            >
                <h1 className="text-2xl font-semibold">
                    Admin Login
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Sign in to manage CivicConnect.
                </p>

                <div className="mt-8">
                    <label className="mb-2 block text-sm text-gray-400">
                        Email
                    </label>

                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter admin email"
                        required
                        className="w-full rounded-lg border border-white/10 bg-black px-4 py-3 outline-none focus:border-white/40"
                    />
                </div>

                <div className="mt-5">
                    <label className="mb-2 block text-sm text-gray-400">
                        Password
                    </label>

                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        required
                        className="w-full rounded-lg border border-white/10 bg-black px-4 py-3 outline-none focus:border-white/40"
                    />
                </div>

                {error && (
                    <p className="mt-4 text-sm text-red-400">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-7 w-full rounded-lg bg-white py-3 font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? "Signing in..." : "Sign In"}
                </button>
            </form>
        </div>
    )
}

export default AdminLogin