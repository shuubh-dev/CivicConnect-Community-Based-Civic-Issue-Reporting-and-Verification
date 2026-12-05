import api from "./axios.api"

export const getDashboardStats = async () => {
    const response = await api.get("/api/auth/admin/dashboard/stats")
    return response.data
}

export const getRevenueStats = async () => {
    const response = await api.get("/api/auth/admin/revenue/stats")
    return response.data
}

export const getRevenueTransactions = async (params = {}) => {
    const response = await api.get(
        "/api/auth/admin/revenue/transactions",
        { params }
    )
    return response.data
}

export const getOrganisations = async (params = {}) => {
    const response = await api.get(
        "/api/auth/admin/organisations",
        { params }
    )
    return response.data
}

export const getOrganisationById = async (id) => {
    const response = await api.get(
        `/api/auth/admin/organisations/${id}`
    )
    return response.data
}

export const updateOrganisationStatus = async (id, status) => {
    const response = await api.patch(
        `/api/auth/admin/organisations/${id}/status`,
        { status }
    )
    return response.data
}