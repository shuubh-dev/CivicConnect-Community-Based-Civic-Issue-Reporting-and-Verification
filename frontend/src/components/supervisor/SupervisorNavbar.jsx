
import { NavLink, useNavigate } from "react-router-dom"
import { supervisorLogout } from "../../api/supervisor.api"

function SupervisorNavbar() {
    const navigate = useNavigate()

    const handleLogout = async () => {
        try {
            await supervisorLogout()
            navigate("/login", { replace: true })
        } catch (error) {
            console.error("Logout failed:", error)
        }
    }

    return (
        <nav className="mx-auto flex w-full max-w-6xl items-center justify-between rounded-full border border-white/15 bg-[#111111]/90 px-7 py-4">
            <div className="text-xl font-semibold tracking-tight">
                civic<span className="text-emerald-500">Connect</span>
            </div>

            <div className="flex items-center gap-8">
                <NavLink
                    to="/supervisor/dashboard"
                    end
                    className={({ isActive }) =>
                        `text-sm transition-colors ${
                            isActive
                                ? "text-white"
                                : "text-gray-500 hover:text-white"
                        }`
                    }
                >
                    Overview
                </NavLink>
            </div>

            <button
                onClick={handleLogout}
                className="rounded-full border border-white/20 px-4 py-2 text-sm text-gray-300 transition hover:border-red-400 hover:text-red-400"
            >
                Logout
            </button>
        </nav>
    )
}

export default SupervisorNavbar
