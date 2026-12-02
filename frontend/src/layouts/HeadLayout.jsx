
import { Outlet } from "react-router-dom"
import HeadNavbar from "../components/head/HeadNavbar"

function HeadLayout() {
    return (
        <div className="min-h-screen bg-black px-6 py-6 text-white">
            <HeadNavbar />

            <main className="mx-auto mt-12 w-full max-w-6xl">
                <Outlet />
            </main>
        </div>
    )
}

export default HeadLayout
