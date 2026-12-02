import api from "./axios"

export const adminLogin = async (credentials) => {
    const response = await api.post("/api/auth/admin/login", credentials)
    return response.data
}

export const getAdmin = async () => {
    const response = await api.get("/api/auth/admin/me")
    return response.data
}

export const adminLogout = async () => {
    const response = await api.post("/api/auth/admin/logout")
    return response.data
}