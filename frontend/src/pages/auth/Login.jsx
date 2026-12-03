
import { useState } from "react"
import { Link } from "react-router-dom"
import { useNavigate } from "react-router-dom"
import { headLogin } from "../../api/auth.api"
import { supervisorLogin } from "../../api/supervisor.api"

const roles = [
    { id: "head", label: "Head", available: true },
    { id: "authority", label: "Authority", available: true },
    { id: "worker", label: "Worker", available: false },
    { id: "citizen", label: "Citizen", available: false }
]

const Login = () => {
    const [role, setRole] = useState("head")
    const [identifier, setIdentifier] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    
const handleSubmit = async (e) => {
    e.preventDefault()

    setLoading(true)
    setError("")

    try {
        const credentials = {
            email: identifier.trim().toLowerCase(),
            password
        }

        if (role === "head") {
            await headLogin(credentials)
            navigate("/head/dashboard", { replace: true })
        } 
        else if (role === "authority") {
            await supervisorLogin(credentials)
            navigate("/supervisor/dashboard", { replace: true })
        } 
        else {
            setError("This login role is not available yet.")
        }

    } catch (error) {
        setError(
            error.response?.data?.message ||
            "Login failed. Please try again."
        )
    } finally {
        setLoading(false)
    }
}


    return (
        <div className="min-h-screen bg-black text-white">

            <main className="mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-6 py-12 lg:grid-cols-2 lg:gap-20 lg:px-16">

                <section className="flex flex-col justify-center lg:pr-10">

                    <div className="mb-5 text-4xl font-semibold tracking-tight sm:text-5xl">
                        civic<span className="text-emerald-500">Connect</span>
                    </div>

                    <h1 className="max-w-xl text-3xl font-medium leading-relaxed tracking-tight text-white sm:text-4xl">
                        Community-Based Civic Issue Reporting
                        <br className="hidden sm:block" />
                        and Verification
                    </h1>

                </section>

                <section className="flex items-center justify-center">

                    <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0b0b0b] p-7 shadow-2xl shadow-white/2 sm:p-9">

                        <div className="mb-8">
                            <h2 className="text-2xl font-semibold">
                                Welcome back
                            </h2>

                            <p className="mt-2 text-sm text-neutral-500">
                                Login to your CivicConnect account
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">

                            <div>
                                <label className="mb-3 block text-sm font-medium text-neutral-300">
                                    Login as
                                </label>

                                <div className="grid grid-cols-2 gap-3">
                                    {roles.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            disabled={!item.available}
                                            onClick={() => setRole(item.id)}
                                            className={`rounded-lg border px-4 py-3 text-sm transition ${role === item.id
                                                    ? "border-emerald-500 bg-emerald-500/10 text-white"
                                                    : "border-white/15 bg-transparent text-neutral-400 hover:border-white/40"
                                                } ${!item.available
                                                    ? "cursor-not-allowed opacity-35"
                                                    : "cursor-pointer"
                                                }`}
                                        >
                                            {item.label}
                                            {!item.available && (
                                                <span className="ml-1 text-[10px]">
                                                    (Soon)
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label htmlFor="identifier" className="mb-2 block text-sm font-medium text-neutral-300">
                                    Email
                                </label>

                                <input
                                    id="identifier"
                                    type="text"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    placeholder="Enter your email"
                                    autoComplete="username"
                                    required
                                    className="w-full rounded-lg border border-white/15 bg-black px-4 py-3 text-sm outline-none transition placeholder:text-neutral-600 focus:border-emerald-500"
                                />
                            </div>

                            <div>
                                <div className="mb-2 flex items-center justify-between">
                                    <label htmlFor="password" className="text-sm font-medium text-neutral-300">
                                        Password
                                    </label>

                                    <button
                                        type="button"
                                        className="text-xs text-neutral-500 transition hover:text-white"
                                    >
                                        Forgot password?
                                    </button>
                                </div>

                                <div className="relative">
                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        required
                                        className="w-full rounded-lg border border-white/15 bg-black px-4 py-3 pr-16 text-sm outline-none transition placeholder:text-neutral-600 focus:border-emerald-500"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-neutral-500 hover:text-white"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <p className="text-sm text-red-400">{error}</p>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-lg bg-white py-3 font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading ? "Signing in..." : "Login"}
                            </button>

                        </form>

                        <div className="mt-7 border-t border-white/10 pt-6 text-center">
                            <p className="text-sm text-neutral-500">
                                Don't have an account?
                                <Link
                                    to="/register"
                                    className="ml-1 font-medium text-emerald-500 transition hover:text-emerald-400"
                                >
                                    Register
                                </Link>
                            </p>
                        </div>

                    </div>

                </section>

            </main>

        </div>
    )
}

export default Login
