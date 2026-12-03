
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { verifyHeadDetails, registerHead } from "../../api/auth.api"

const roles = [
    { id: "head", label: "Head", available: true },
    { id: "authority", label: "Authority", available: false },
    { id: "worker", label: "Worker", available: false },
    { id: "citizen", label: "Citizen", available: false }
]

const Register = () => {
    const navigate = useNavigate()

    const [role, setRole] = useState("head")
    const [step, setStep] = useState(1)

    const [email, setEmail] = useState("")
    const [organisationCode, setOrganisationCode] = useState("")
    const [verificationToken, setVerificationToken] = useState("")

    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const handleVerifyDetails = async (e) => {
        e.preventDefault()

        setLoading(true)
        setError("")

        try {
            const data = await verifyHeadDetails({
                email: email.trim().toLowerCase(),
                organisationCode: organisationCode.trim()
            })

            setVerificationToken(data.verificationToken)
            setStep(2)

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to verify details. Please try again."
            )
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async (e) => {
        e.preventDefault()

        setError("")

        if (password.length < 8) {
            setError("Password must be at least 8 characters.")
            return
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.")
            return
        }

        setLoading(true)

        try {
            await registerHead({
                verificationToken,
                password,
                confirmPassword
            })

            navigate("/head/dashboard", { replace: true })

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-black text-white">

            <main className="mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-6 py-12 lg:grid-cols-2 lg:gap-20 lg:px-16">

                {/* Branding */}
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

                {/* Registration Card */}
                <section className="flex items-center justify-center">

                    <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0b0b0b] p-7 shadow-2xl shadow-white/2 sm:p-9">

                        <div className="mb-8">

                            <p className="mb-3 text-xs font-medium tracking-wider text-emerald-500">
                                {role === "head" ? `STEP ${step} OF 2` : "REGISTRATION"}
                            </p>

                            <h2 className="text-2xl font-semibold">
                                {role !== "head"
                                    ? "Registration coming soon"
                                    : step === 1
                                        ? "Create your account"
                                        : "Create your password"}
                            </h2>

                            <p className="mt-2 text-sm text-neutral-500">
                                {role !== "head"
                                    ? `Registration for ${roles.find(item => item.id === role)?.label} will be available soon.`
                                    : step === 1
                                        ? "Verify your organisation details to get started."
                                        : "Set a secure password for your Head account."}
                            </p>

                        </div>

                        {/* Role Selection */}
                        <div className="mb-7">

                            <label className="mb-3 block text-sm font-medium text-neutral-300">
                                Register as
                            </label>

                            <div className="grid grid-cols-2 gap-3">

                                {roles.map((item) => (

                                    <button
                                        key={item.id}
                                        type="button"
                                        disabled={!item.available}
                                        onClick={() => {
                                            setRole(item.id)
                                            setError("")
                                        }}
                                        className={`rounded-lg border px-4 py-3 text-sm transition ${
                                            role === item.id
                                                ? "border-emerald-500 bg-emerald-500/10 text-white"
                                                : "border-white/15 bg-transparent text-neutral-400 hover:border-white/40"
                                        } ${
                                            !item.available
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

                        {/* Head Registration */}
                        {role === "head" && (

                            <>
                                {step === 1 ? (

                                    <form
                                        onSubmit={handleVerifyDetails}
                                        className="space-y-5"
                                    >

                                        <div>
                                            <label
                                                htmlFor="email"
                                                className="mb-2 block text-sm font-medium text-neutral-300"
                                            >
                                                Email
                                            </label>

                                            <input
                                                id="email"
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="Enter your registered email"
                                                autoComplete="email"
                                                required
                                                className="w-full rounded-lg border border-white/15 bg-black px-4 py-3 text-sm outline-none transition placeholder:text-neutral-600 focus:border-emerald-500"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="organisationCode"
                                                className="mb-2 block text-sm font-medium text-neutral-300"
                                            >
                                                Head Registration Code
                                            </label>

                                            <input
                                                id="organisationCode"
                                                type="text"
                                                value={organisationCode}
                                                onChange={(e) => setOrganisationCode(e.target.value)}
                                                placeholder="Enter your registration code"
                                                required
                                                className="w-full rounded-lg border border-white/15 bg-black px-4 py-3 text-sm outline-none transition placeholder:text-neutral-600 focus:border-emerald-500"
                                            />
                                        </div>

                                        {error && (
                                            <p className="text-sm text-red-400">
                                                {error}
                                            </p>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="w-full rounded-lg bg-white py-3 font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {loading ? "Verifying..." : "Verify Details"}
                                        </button>

                                    </form>

                                ) : (

                                    <form
                                        onSubmit={handleRegister}
                                        className="space-y-5"
                                    >

                                        <div>
                                            <label
                                                htmlFor="password"
                                                className="mb-2 block text-sm font-medium text-neutral-300"
                                            >
                                                Create Password
                                            </label>

                                            <div className="relative">

                                                <input
                                                    id="password"
                                                    type={showPassword ? "text" : "password"}
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    placeholder="Create a password"
                                                    autoComplete="new-password"
                                                    minLength={8}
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

                                        <div>
                                            <label
                                                htmlFor="confirmPassword"
                                                className="mb-2 block text-sm font-medium text-neutral-300"
                                            >
                                                Confirm Password
                                            </label>

                                            <input
                                                id="confirmPassword"
                                                type={showPassword ? "text" : "password"}
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                placeholder="Confirm your password"
                                                autoComplete="new-password"
                                                required
                                                className="w-full rounded-lg border border-white/15 bg-black px-4 py-3 text-sm outline-none transition placeholder:text-neutral-600 focus:border-emerald-500"
                                            />
                                        </div>

                                        {error && (
                                            <p className="text-sm text-red-400">
                                                {error}
                                            </p>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="w-full rounded-lg bg-white py-3 font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {loading ? "Creating Account..." : "Create Account"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setStep(1)
                                                setVerificationToken("")
                                                setPassword("")
                                                setConfirmPassword("")
                                                setError("")
                                            }}
                                            className="w-full text-sm text-neutral-500 transition hover:text-white"
                                        >
                                            Back
                                        </button>

                                    </form>

                                )}
                            </>

                        )}

                        {/* Coming Soon */}
                        {role !== "head" && (
                            <div className="rounded-xl border border-dashed border-white/15 bg-white/2 p-6 text-center">

                                <p className="text-sm font-medium text-neutral-300">
                                    We're working on it!
                                </p>

                                <p className="mt-2 text-xs leading-relaxed text-neutral-500">
                                    This registration process will be available in an upcoming update.
                                </p>

                            </div>
                        )}

                        {/* Login Link */}
                        <div className="mt-7 border-t border-white/10 pt-6 text-center">

                            <p className="text-sm text-neutral-500">
                                Already have an account?

                                <Link
                                    to="/login"
                                    className="ml-1 font-medium text-emerald-500 transition hover:text-emerald-400"
                                >
                                    Login
                                </Link>
                            </p>

                        </div>

                    </div>

                </section>

            </main>

        </div>
    )
}

export default Register
