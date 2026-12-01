import { BrowserRouter, Routes, Route } from "react-router-dom"
import Home from "./pages/Home"
import Subscription from "./pages/Subscription"
import AdminLayout from "./layouts/AdminLayout"
import Dashboard from "./pages/admin/Dashboard"

function App() {
    return (
        <BrowserRouter>
            <main className="min-h-screen bg-black text-white">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/subscription" element={<Subscription />} />

                    <Route path="/admin" element={<AdminLayout />}>
                        <Route index element={<Dashboard />} />
                    </Route>
                </Routes>
            </main>
        </BrowserRouter>
    )
}

export default App