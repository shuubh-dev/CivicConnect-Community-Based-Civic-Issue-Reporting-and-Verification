import { BrowserRouter, Routes, Route } from "react-router-dom"
import Home from "./pages/Home"
import Subscription from "./pages/Subscription"

function App() {
    return (
        <BrowserRouter>
            <main className="min-h-screen bg-black text-white">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/subscription" element={<Subscription />} />
                </Routes>
            </main>
        </BrowserRouter>
    )
}

export default App