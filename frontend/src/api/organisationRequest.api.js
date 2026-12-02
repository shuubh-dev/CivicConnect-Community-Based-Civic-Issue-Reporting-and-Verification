
import api from "./axios.api"

export const submitOrganisationRequest = async (formData) => {
    const response = await api.post(
        "/api/organisation-requests",
        formData
    )

    return response.data
}

export const getOrganisationRequests = async (params = {}) => {
    const response = await api.get(
        "/api/admin/requests",
        { params }
    )

    return response.data
}

export const getOrganisationRequestById = async (id) => {
    const response = await api.get(`/api/admin/requests/${id}`)
    return response.data
}

export const acceptOrganisationRequest = async (id) => {
    const response = await api.patch(`/api/admin/requests/${id}/accept`)
    return response.data
}

export const rejectOrganisationRequest = async (id) => {
    const response = await api.patch(`/api/admin/requests/${id}/reject`)
    return response.data
}
