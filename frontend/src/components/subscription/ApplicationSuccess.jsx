
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"

const ApplicationSuccess = () => {
    const navigate = useNavigate()
    const [seconds, setSeconds] = useState(5)

    useEffect(() => {
        const timer = setInterval(() => {
            setSeconds(prev => {
                if (prev <= 1) {
                    clearInterval(timer)
                    navigate("/")
                    return 0
                }

                return prev - 1
            })
        }, 1000)

        return () => clearInterval(timer)
    }, [navigate])

    return (
        <div className="flex min-h-screen items-center justify-center bg-black px-5 py-12 text-white">
            <div className="w-full max-w-md rounded-2xl border border-emerald-900/70 bg-neutral-950 p-8 text-center">

                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15">
                    <svg
                        className="h-8 w-8 text-emerald-400"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                    >
                        <path d="M5 12.5 10 17l9-10" />
                    </svg>
                </div>

                <p className="mb-3 text-sm font-semibold tracking-widest text-emerald-500">
                    CIVICCONNECT
                </p>

                <h1 className="text-2xl font-semibold">
                    Application submitted!
                </h1>

                <p className="mt-4 text-sm leading-6 text-neutral-400">
                    Your organisation application has been submitted successfully.
                    Please wait for the Admin to review and approve your application.
                </p>

                <div className="mt-6 rounded-xl border border-emerald-900/60 bg-emerald-950/20 p-4">
                    <p className="text-sm font-medium text-emerald-400">
                        Awaiting approval
                    </p>

                    <p className="mt-1 text-xs text-neutral-400">
                        You will be notified through your registered email.
                    </p>
                </div>

                <p className="mt-6 text-xs text-neutral-500">
                    Redirecting to home page in{" "}
                    <span className="font-semibold text-emerald-400">
                        {seconds}
                    </span>{" "}
                    seconds...
                </p>

            </div>
        </div>
    )
}

export default ApplicationSuccess
