
import { NavLink, useNavigate } from "react-router-dom"
import { headLogout } from "../../api/auth.api"

const navigation = [
    { name: "Overview", path: "/head/dashboard" },
    { name: "Authorities", path: "/head/authorities" },
    { name: "Complaints", path: "/head/complaints" },
    { name: "Performance", path: "/head/performance" },
    { name: "Reports", path: "/head/reports" }
]

function HeadNavbar() {
    const navigate = useNavigate()

    const handleLogout = async () => {
        try {
            await headLogout()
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
                {navigation.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        end={item.path === "/head/dashboard"}
                        className={({ isActive }) =>
                            `text-sm transition-colors ${
                                isActive
                                    ? "text-white"
                                    : "text-gray-500 hover:text-white"
                            }`
                        }
                    >
                        {item.name}
                    </NavLink>
                ))}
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

export default HeadNavbar

