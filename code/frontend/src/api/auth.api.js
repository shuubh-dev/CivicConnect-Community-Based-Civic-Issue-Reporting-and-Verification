
import api from "./axios.api"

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

export const headLogin = async (credentials) => {
    const response = await api.post("/api/auth/head/login", credentials)
    return response.data
}

export const verifyHeadDetails = async (data) => {
    const response = await api.post("/api/auth/head/verify-details", data)
    return response.data
}

export const registerHead = async (data) => {
    const response = await api.post("/api/auth/head/register", data)
    return response.data
}

export const getHead = async () => {
    const response = await api.get("/api/auth/head/me")
    return response.data
}

export const headLogout = async () => {
    const response = await api.post("/api/auth/head/logout")
    return response.data
}