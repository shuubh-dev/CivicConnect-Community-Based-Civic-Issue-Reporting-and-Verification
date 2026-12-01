import { NavLink } from "react-router-dom"

const navigation = [
    { name: "Overview", path: "/admin" },
    { name: "Requests", path: "/admin/requests" },
    { name: "Organisations", path: "/admin/organisations" },
    { name: "Revenue", path: "/admin/revenue" },
    { name: "Profile", path: "/admin/profile" }
]

function AdminNavbar() {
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
                        end={item.path === "/admin"}
                        className={({ isActive }) =>
                            `text-sm transition-colors ${isActive
                                ? "text-white"
                                : "text-gray-500 hover:text-white"
                            }`
                        }
                    >
                        {item.name}
                    </NavLink>
                ))}
            </div>

            <button className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-sm">
                A
            </button>

        </nav>
    )
}

export default AdminNavbar