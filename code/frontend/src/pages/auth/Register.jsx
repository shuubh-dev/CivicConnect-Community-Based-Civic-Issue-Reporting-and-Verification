
import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom"

import {
    verifyHeadDetails,
    registerHead
} from "../../api/auth.api"

import {
    verifySupervisorInvitation,
    registerSupervisor
} from "../../api/supervisor.api"

const Register = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const [searchParams] = useSearchParams()

    const isHeadRegistration = location.pathname === "/head/register"
    const isSupervisorRegistration = location.pathname === "/supervisor/register"

    const invitationToken = searchParams.get("token")

    const [step, setStep] = useState(1)
    const [verificationToken, setVerificationToken] = useState("")

    const [headDetails, setHeadDetails] = useState(null)
    const [supervisorDetails, setSupervisorDetails] = useState(null)
    const [invitationVerified, setInvitationVerified] = useState(false)

    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    // Verify Head invitation
    const handleVerifyHeadInvitation = async () => {
        if (!invitationToken) {
            setError("Invitation token is missing or invalid.")
            return
        }

        setLoading(true)
        setError("")

        try {
            const data = await verifyHeadDetails({
                token: invitationToken
            })

            setVerificationToken(data.verificationToken)
            setHeadDetails(data.head)
            setInvitationVerified(true)
            setStep(2)

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "This invitation is invalid or has expired."
            )
        } finally {
            setLoading(false)
        }
    }

    // Verify Supervisor invitation
    const handleVerifySupervisorInvitation = async () => {
        if (!invitationToken) {
            setError("Invitation token is missing or invalid.")
            return
        }

        setLoading(true)
        setError("")

        try {
            const data = await verifySupervisorInvitation({
                token: invitationToken
            })

            setVerificationToken(data.verificationToken)
            setSupervisorDetails(data.supervisor)
            setInvitationVerified(true)
            setStep(2)

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "This invitation is invalid or has expired."
            )
        } finally {
            setLoading(false)
        }
    }

    // Automatically verify invitation when registration page opens
    useEffect(() => {
        if (isHeadRegistration) {
            handleVerifyHeadInvitation()
        } else if (isSupervisorRegistration) {
            handleVerifySupervisorInvitation()
        }
    }, [location.pathname, invitationToken])

    // Create account
    const handleRegister = async (e) => {
        e.preventDefault()
        setError("")

        if (!verificationToken || !invitationVerified) {
            setError("Please verify your invitation first.")
            return
        }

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
            if (isSupervisorRegistration) {
                await registerSupervisor({
                    verificationToken,
                    password,
                    confirmPassword
                })

                navigate("/supervisor/dashboard", { replace: true })

            } else {
                await registerHead({
                    verificationToken,
                    password,
                    confirmPassword
                })

                navigate("/head/dashboard", { replace: true })
            }

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            )
        } finally {
            setLoading(false)
        }
    }

    // Read-only detail field
    const DetailField = ({ label, value }) => (
        <div>
            <label className="mb-2 block text-sm text-neutral-400">
                {label}
            </label>

            <input
                value={value || ""}
                readOnly
                className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm text-neutral-300 outline-none"
            />
        </div>
    )

    // Public registration page
    if (!isHeadRegistration && !isSupervisorRegistration) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-black px-6 text-white">
                <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0b0b0b] p-9 text-center">

                    <div className="mb-5 text-3xl font-semibold">
                        civic<span className="text-emerald-500">Connect</span>
                    </div>

                    <h1 className="text-2xl font-semibold">
                        Registration
                    </h1>

                    <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                        Public account registration is coming soon.
                    </p>

                    <Link
                        to="/login"
                        className="mt-7 inline-block rounded-lg bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200"
                    >
                        Go to Login
                    </Link>

                </div>
            </div>
        )
    }

    const registrationTitle = isHeadRegistration ? "Head" : "Supervisor"

    const pageTitle = loading && step === 1
        ? "Verifying invitation..."
        : error && step === 1
            ? "Invitation verification failed"
            : step === 2
                ? "Confirm your details"
                : "Create your password"

    const pageDescription = step === 1
        ? "Your invitation link is being verified."
        : step === 2
            ? "Review your verified account details."
            : "Set a secure password for your account."

    const accountDetails = isHeadRegistration
        ? headDetails
        : supervisorDetails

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

                        {/* Heading */}
                        <div className="mb-8">

                            <p className="mb-3 text-xs font-medium tracking-wider text-emerald-500">
                                {registrationTitle.toUpperCase()} REGISTRATION · STEP {step} OF 3
                            </p>

                            <h2 className="text-2xl font-semibold">
                                {pageTitle}
                            </h2>

                            <p className="mt-2 text-sm text-neutral-500">
                                {pageDescription}
                            </p>

                        </div>

                        {/* Invitation verification */}
                        {step === 1 && (
                            <div className="space-y-5">

                                {loading && (
                                    <p className="text-sm text-neutral-400">
                                        Please wait while we verify your invitation...
                                    </p>
                                )}

                                {error && (
                                    <div className="space-y-4">
                                        <p className="text-sm text-red-400">
                                            {error}
                                        </p>

                                        <button
                                            type="button"
                                            onClick={
                                                isHeadRegistration
                                                    ? handleVerifyHeadInvitation
                                                    : handleVerifySupervisorInvitation
                                            }
                                            disabled={loading || !invitationToken}
                                            className="w-full rounded-lg bg-white py-3 font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                )}

                                {!invitationToken && (
                                    <p className="text-sm text-red-400">
                                        Invitation token is missing. Please open the registration link sent to your email.
                                    </p>
                                )}

                            </div>
                        )}

                        {/* Verified Account Details */}
                        {step === 2 && invitationVerified && accountDetails && (
                            <div className="space-y-5">

                                <div className="space-y-4">

                                    <DetailField
                                        label="Full Name"
                                        value={accountDetails.name}
                                    />

                                    <DetailField
                                        label="Email Address"
                                        value={accountDetails.email}
                                    />

                                    <DetailField
                                        label="Organisation"
                                        value={accountDetails.organisation}
                                    />

                                    {isSupervisorRegistration && (
                                        <DetailField
                                            label="Assigned Authority"
                                            value={supervisorDetails.authority}
                                        />
                                    )}

                                    <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                                        <p className="text-xs text-emerald-400">
                                            ✓ Invitation and account details verified
                                        </p>
                                    </div>

                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setStep(3)
                                        setError("")
                                    }}
                                    className="w-full rounded-lg bg-white py-3 font-semibold text-black transition hover:bg-neutral-200"
                                >
                                    Next
                                </button>

                            </div>
                        )}

                        {/* Password Creation */}
                        {step === 3 && invitationVerified && (
                            <form onSubmit={handleRegister} className="space-y-5">

                                <div>
                                    <label
                                        htmlFor="accountPassword"
                                        className="mb-2 block text-sm font-medium text-neutral-300"
                                    >
                                        Create Password
                                    </label>

                                    <div className="relative">
                                        <input
                                            id="accountPassword"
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
                                    <p className="text-sm text-red-400">{error}</p>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full rounded-lg bg-white py-3 font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {loading ? "Creating Account..." : "Create Account"}
                                </button>

                            </form>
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
