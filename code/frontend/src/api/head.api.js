import api from "./axios.api"

// Authorities
export const getAuthorities = async (params = {}) => {
    const response = await api.get("/api/head/authorities", { params })
    return response.data
}

export const getAuthorityPerformance = async () => {
    const response = await api.get("/api/head/authorities/performance")
    return response.data
}

// Complaints
export const getComplaintStats = async () => {
    const response = await api.get("/api/head/complaints/stats")
    return response.data
}

export const getComplaints = async (params = {}) => {
    const response = await api.get("/api/head/complaints", { params })
    return response.data
}

export const getComplaintById = async (id) => {
    const response = await api.get(`/api/head/complaints/${id}`)
    return response.data
}

// Tasks
export const getTaskStats = async () => {
    const response = await api.get("/api/head/tasks/stats")
    return response.data
}

export const getTasks = async (params = {}) => {
    const response = await api.get("/api/head/tasks", { params })
    return response.data
}


// Create authority
export const createAuthority = async (data) => {
    const response = await api.post("/api/head/authorities", data)
    return response.data
}

// Get one authority
export const getAuthorityById = async (id) => {
    const response = await api.get(`/api/head/authorities/${id}`)
    return response.data
}

// Update authority
export const updateAuthority = async (id, data) => {
    const response = await api.patch(`/api/head/authorities/${id}`, data)
    return response.data
}

// Assign supervisor

export const assignSupervisor = async (id, data) => {
    const response = await api.post(
        `/api/head/authorities/${id}/supervisor`,
        data
    )
    return response.data
}


// Get tasks belonging to one authority
export const getAuthorityTasks = async (id, params = {}) => {
    const response = await api.get(
        `/api/head/authorities/${id}/tasks`,
        { params }
    )
    return response.data
}

export const removeSupervisor = async (id) => {
    const response = await api.delete(
        `/api/head/authorities/${id}/supervisor`
    )
    return response.data
}

export const updatePendingSupervisor = async (id, data) => {
    const response = await api.patch(
        `/api/head/authorities/${id}/supervisor`,
        data
    )
    return response.data
}

export const getHeadDashboardStats = async () => {
    const response = await api.get("/api/auth/head/dashboard/stats")
    return response.data
}