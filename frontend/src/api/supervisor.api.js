
import api from "./axios.api"

// Supervisor invitation verification
export const verifySupervisorInvitation = async (data) => {
    const response = await api.post(
        "/api/auth/supervisor/verify-invitation",
        data
    )
    return response.data
}

// Supervisor registration
export const registerSupervisor = async (data) => {
    const response = await api.post(
        "/api/auth/supervisor/register",
        data
    )
    return response.data
}

// Supervisor login
export const supervisorLogin = async (credentials) => {
    const response = await api.post(
        "/api/auth/supervisor/login",
        credentials
    )
    return response.data
}

// Get logged-in Supervisor
export const getSupervisor = async () => {
    const response = await api.get("/api/auth/supervisor/me")
    return response.data
}

// Supervisor logout
export const supervisorLogout = async () => {
    const response = await api.post("/api/auth/supervisor/logout")
    return response.data
}

// Supervisor dashboard statistics
export const getSupervisorDashboardStats = async () => {
    const response = await api.get(
        "/api/supervisor/dashboard/stats"
    )
    return response.data
}
