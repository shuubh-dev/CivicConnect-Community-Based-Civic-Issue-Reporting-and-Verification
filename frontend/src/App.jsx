import { BrowserRouter, Routes, Route } from "react-router-dom"
import ApiRouteMap from "./pages/ApiRouteMap"
import Home from "./pages/Home"
import Subscription from "./pages/Subscription"
import AdminLayout from "./layouts/AdminLayout"
import Dashboard from "./pages/admin/Dashboard"
import Requests from "./pages/admin/Requests"
import RequestDetails from "./pages/admin/RequestDetails"
import AdminLogin from "./pages/admin/AdminLogin"
import AdminProtectedRoute from "./components/admin/AdminProtectedRoute"
import Revenue from "./pages/admin/Revenue"
import Organisations from "./pages/admin/Organisations"
import OrganisationDetails from "./pages/admin/OrganisationDetails"
import Profile from "./pages/admin/Profile"
import Login from "./pages/auth/Login"
import HeadDashboard from "./pages/head/Dashboard"
import Register from "./pages/auth/Register"
import HeadProtectedRoute from "./components/head/HeadProtectedRoute"
import HeadLayout from "./layouts/HeadLayout"
import Authorities from "./pages/head/Authorities"
import Complaints from "./pages/head/Complaints"
import Performance from "./pages/head/Performance"
import Reports from "./pages/head/Reports"
import SupervisorLayout from "./layouts/SupervisorLayout"
import SupervisorDashboard from "./pages/supervisor/Dashboard"
import SupervisorProtectedRoute from "./components/supervisor/SupervisorProtectedRoute"

function App() {
    return (
        <BrowserRouter>
            <main className="min-h-screen bg-black text-white">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/subscription" element={<Subscription />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route
                        path="/head"
                        element={
                            <HeadProtectedRoute>
                                <HeadLayout />
                            </HeadProtectedRoute>
                        }
                    >
                        <Route path="dashboard" element={<HeadDashboard />} />
                        <Route path="authorities" element={<Authorities />} />
                        <Route path="complaints" element={<Complaints />} />
                        <Route path="performance" element={<Performance />} />
                        <Route path="reports" element={<Reports />} />
                    </Route>


                    <Route
                        path="/supervisor"
                        element={
                            <SupervisorProtectedRoute>
                                <SupervisorLayout />
                            </SupervisorProtectedRoute>
                        }
                    >
                        <Route path="dashboard" element={<SupervisorDashboard />} />
                    </Route>

                    <Route path="/admin/login" element={<AdminLogin />} />

                    <Route
                        path="/admin"
                        element={
                            <AdminProtectedRoute>
                                <AdminLayout />
                            </AdminProtectedRoute>
                        }
                    >
                        <Route index element={<Dashboard />} />
                        <Route path="requests" element={<Requests />} />
                        <Route path="requests/:id" element={<RequestDetails />} />
                        <Route path="revenue" element={<Revenue />} />
                        <Route path="organisations" element={<Organisations />} />
                        <Route path="organisations/:id" element={<OrganisationDetails />} />
                        <Route path="profile" element={<Profile />} />
                    </Route>


                    <Route path="/api-map" element={<ApiRouteMap />} />
                </Routes>
            </main>
        </BrowserRouter>
    )
}

export default App