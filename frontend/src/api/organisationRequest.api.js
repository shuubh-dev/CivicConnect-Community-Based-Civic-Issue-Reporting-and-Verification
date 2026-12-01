import api from "./axios"

export const submitOrganisationRequest = async (formData) => {
    const response = await api.post(
        "/api/organisation-requests",
        formData
    )

    return response.data
}
