import { Outlet } from "react-router-dom"
import AdminNavbar from "../components/admin/AdminNavbar"

function AdminLayout() {
    return (
        <div className="min-h-screen bg-black px-6 py-6 text-white">
            <AdminNavbar />

            <main className="mx-auto mt-12 w-full max-w-6xl">
                <Outlet />
            </main>
        </div>
    )
}

export default AdminLayout
