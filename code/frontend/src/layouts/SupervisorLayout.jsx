
import { Outlet } from "react-router-dom"
import SupervisorNavbar from "../components/supervisor/SupervisorNavbar"

function SupervisorLayout() {
    return (
        <div className="min-h-screen bg-black px-6 py-6 text-white">
            <SupervisorNavbar />

            <main className="mx-auto mt-12 w-full max-w-6xl">
                <Outlet />
            </main>
        </div>
    )
}

export default SupervisorLayout
