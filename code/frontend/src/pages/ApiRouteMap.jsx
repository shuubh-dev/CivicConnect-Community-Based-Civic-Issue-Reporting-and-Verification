
const routeGroups = [
    {
        page: "Admin Authentication",
        frontend: "Admin Login / Authentication",
        frontendPath: "/login",
        apis: [
            { method: "POST", endpoint: "/api/auth/admin/login", fn: "adminLogin", pageStatus: "Not verified" },
            { method: "GET", endpoint: "/api/auth/admin/me", fn: "getAdmin", pageStatus: "Not verified" },
            { method: "POST", endpoint: "/api/auth/admin/logout", fn: "adminLogout", pageStatus: "Not verified" }
        ]
    },
    {
        page: "Admin Organisation Requests",
        frontend: "Admin Requests",
        frontendPath: "/admin/requests",
        apis: [
            { method: "GET", endpoint: "/api/admin/requests", fn: "getOrganisationRequests", pageStatus: "Not verified" },
            { method: "GET", endpoint: "/api/admin/requests/:id", fn: "getOrganisationRequestById", pageStatus: "Not verified" },
            { method: "PATCH", endpoint: "/api/admin/requests/:id/accept", fn: "acceptOrganisationRequest", pageStatus: "Not verified" },
            { method: "PATCH", endpoint: "/api/admin/requests/:id/reject", fn: "rejectOrganisationRequest", pageStatus: "Not verified" }
        ]
    },
    {
        page: "Admin Dashboard",
        frontend: "Admin Dashboard",
        frontendPath: "/admin/dashboard",
        apis: [
            { method: "GET", endpoint: "/api/auth/admin/dashboard/stats", fn: "getDashboardStats", pageStatus: "Not used" }
        ]
    },
    {
        page: "Admin Organisations",
        frontend: "Admin Organisations",
        frontendPath: "/admin/organisations",
        apis: [
            { method: "GET", endpoint: "/api/auth/admin/organisations", fn: "getOrganisations", pageStatus: "Not verified" },
            { method: "GET", endpoint: "/api/auth/admin/organisations/:id", fn: "getOrganisationById", pageStatus: "Not verified" },
            { method: "PATCH", endpoint: "/api/auth/admin/organisations/:id/status", fn: "updateOrganisationStatus", pageStatus: "Not verified" }
        ]
    },
    {
        page: "Admin Revenue",
        frontend: "Admin Revenue",
        frontendPath: "/admin/revenue",
        apis: [
            { method: "GET", endpoint: "/api/auth/admin/revenue/stats", fn: "getRevenueStats", pageStatus: "Not verified" },
            { method: "GET", endpoint: "/api/auth/admin/revenue/transactions", fn: "getRevenueTransactions", pageStatus: "Not verified" }
        ]
    },
    {
        page: "Head Authentication",
        frontend: "Head Login / Registration",
        frontendPath: "/login",
        apis: [
            { method: "POST", endpoint: "/api/auth/head/register", fn: "registerHead", pageStatus: "Not verified" },
            { method: "POST", endpoint: "/api/auth/head/login", fn: "headLogin", pageStatus: "Not verified" },
            { method: "GET", endpoint: "/api/auth/head/me", fn: "getHead", pageStatus: "Used in Head authentication / Dashboard" },
            { method: "POST", endpoint: "/api/auth/head/logout", fn: "headLogout", pageStatus: "Not verified" },
            { method: "POST", endpoint: "/api/auth/head/verify-details", fn: "verifyHeadDetails", pageStatus: "Not verified" }
        ]
    },
    {
        page: "Head Dashboard",
        frontend: "/head/dashboard",
        frontendPath: "/head/dashboard",
        apis: [
            { method: "GET", endpoint: "/api/auth/head/dashboard/stats", fn: "getHeadDashboardStats", pageStatus: "Used" },
            { method: "GET", endpoint: "/api/head/authorities/performance", fn: "getAuthorityPerformance", pageStatus: "Used" },
            { method: "GET", endpoint: "/api/head/complaints/stats", fn: "getComplaintStats", pageStatus: "Not used on Dashboard" },
            { method: "GET", endpoint: "/api/head/tasks/stats", fn: "getTaskStats", pageStatus: "Not used on Dashboard" }
        ]
    },
    {
        page: "Head Authorities",
        frontend: "/head/authorities",
        frontendPath: "/head/authorities",
        apis: [
            { method: "GET", endpoint: "/api/head/authorities", fn: "getAuthorities", pageStatus: "Used" },
            { method: "POST", endpoint: "/api/head/authorities", fn: "createAuthority", pageStatus: "Used" },
            { method: "GET", endpoint: "/api/head/authorities/:id", fn: "getAuthorityById", pageStatus: "Used" },
            { method: "PATCH", endpoint: "/api/head/authorities/:id", fn: "updateAuthority", pageStatus: "Used" },
            { method: "POST", endpoint: "/api/head/authorities/:id/supervisor", fn: "assignSupervisor", pageStatus: "Used" },
            { method: "PATCH", endpoint: "/api/head/authorities/:id/supervisor", fn: "updatePendingSupervisor", pageStatus: "Used" },
            { method: "DELETE", endpoint: "/api/head/authorities/:id/supervisor", fn: "removeSupervisor", pageStatus: "Used" }
        ]
    },
    {
        page: "Head Complaints",
        frontend: "/head/complaints",
        frontendPath: "/head/complaints",
        apis: [
            { method: "GET", endpoint: "/api/head/complaints", fn: "getComplaints", pageStatus: "Used" },
            { method: "GET", endpoint: "/api/head/complaints/stats", fn: "getComplaintStats", pageStatus: "Used" },
            { method: "GET", endpoint: "/api/head/complaints/:id", fn: "getComplaintById", pageStatus: "Used; requires a valid complaint ID" }
        ]
    },
    {
        page: "Head Performance",
        frontend: "/head/performance",
        frontendPath: "/head/performance",
        apis: [
            { method: "GET", endpoint: "/api/head/authorities/performance", fn: "getAuthorityPerformance", pageStatus: "Used" }
        ]
    },
    {
        page: "Head Reports",
        frontend: "/head/reports",
        frontendPath: "/head/reports",
        apis: [
            { method: "GET", endpoint: "/api/head/complaints/stats", fn: "getComplaintStats", pageStatus: "Used" },
            { method: "GET", endpoint: "/api/head/tasks/stats", fn: "getTaskStats", pageStatus: "Used" },
            { method: "GET", endpoint: "/api/head/authorities/performance", fn: "getAuthorityPerformance", pageStatus: "Used" }
        ]
    },
    {
        page: "Head Task Monitoring",
        frontend: "Head Task Monitoring",
        frontendPath: "/head/authorities",
        apis: [
            { method: "GET", endpoint: "/api/head/tasks", fn: "getTasks", pageStatus: "Function exists; page usage not confirmed" },
            { method: "GET", endpoint: "/api/head/tasks/stats", fn: "getTaskStats", pageStatus: "Function exists; page usage not confirmed" },
            { method: "GET", endpoint: "/api/head/authorities/:id/tasks", fn: "getAuthorityTasks", pageStatus: "Function exists; page usage not confirmed" }
        ]
    },
    {
        page: "Authority Authentication",
        frontend: "Authority Login / Registration",
        frontendPath: "/authority/login",
        apis: [
            { method: "POST", endpoint: "/api/auth/supervisor/verify-invitation", fn: "verifySupervisorInvitation", pageStatus: "Not created" },
            { method: "POST", endpoint: "/api/auth/supervisor/register", fn: "registerSupervisor", pageStatus: "Not created" },
            { method: "POST", endpoint: "/api/auth/supervisor/login", fn: "supervisorLogin", pageStatus: "Not created" },
            { method: "GET", endpoint: "/api/auth/supervisor/me", fn: "getSupervisor", pageStatus: "Not created" },
            { method: "POST", endpoint: "/api/auth/supervisor/logout", fn: "supervisorLogout", pageStatus: "Not created" }
        ]
    },
    {
        page: "Authority Dashboard",
        frontend: "Authority Dashboard",
        frontendPath: "/authority/dashboard",
        apis: [
            { method: "GET", endpoint: "/api/supervisor/dashboard/stats", fn: "getSupervisorDashboardStats", pageStatus: "Not created" }
        ]
    }
]

const methodColors = {
    GET: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    POST: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    PATCH: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    DELETE: "bg-red-500/10 text-red-400 border-red-500/20"
}

const moduleCounts = [
    { name: "Admin", count: 13 },
    { name: "Head", count: 20 },
    { name: "Authority", count: 6 }
]

function ApiRouteMap() {

    // Flatten all API references
    const allApiReferences = routeGroups.flatMap(group => group.apis)

    // Deduplicate using HTTP method + endpoint
    const uniqueApis = [
        ...new Map(
            allApiReferences.map(api => [
                `${api.method}:${api.endpoint}`,
                api
            ])
        ).values()
    ]

    // Count unique backend endpoints
    const totalApis = uniqueApis.length

    // HTTP method counts based on unique endpoints
    const methodCounts = uniqueApis.reduce((counts, api) => {
        counts[api.method] = (counts[api.method] || 0) + 1
        return counts
    }, {})

    // Count frontend references separately
    const totalReferences = allApiReferences.length

    const frontendBaseUrl = window.location.origin
    const backendBaseUrl =
        import.meta.env.VITE_API_BASE_URL || "Not configured"

    const openFrontendPage = (path) => {
        if (!path) return
        window.location.href = path
    }

    const getStatusColor = (status) => {
        if (status.startsWith("Used")) {
            return "text-emerald-400"
        }

        if (
            status === "Not created" ||
            status === "Function not created" ||
            status === "Not used" ||
            status === "Not connected"
        ) {
            return "text-red-400"
        }

        return "text-yellow-400"
    }

    const getStatusLabel = (status) => {
        if (status.startsWith("Used")) {
            return "Connected"
        }

        if (status === "Not created" || status === "Function not created") {
            return "Not created"
        }

        if (status === "Not used") {
            return "Not used"
        }

        if (status === "Not connected") {
            return "Not connected"
        }

        return "Not verified"
    }

    return (
        <div className="min-h-screen bg-[#090909] p-5 text-white sm:p-10">
            <div className="mx-auto max-w-6xl space-y-8">

                {/* Header */}
                <div>
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                            <span className="text-2xl">⌘</span>
                        </div>

                        <div>
                            <h1 className="text-3xl font-bold">
                                API Route Map
                            </h1>
                            <p className="mt-1 text-sm text-gray-500">
                                CivicConnect Developer Reference
                            </p>
                        </div>
                    </div>
                </div>

                {/* Summary */}
                <div className="grid gap-4 sm:grid-cols-2">

                    <div className="relative overflow-hidden rounded-2xl border border-blue-500/20 bg-linear-to-br from-blue-500/15 to-[#111] p-6">
                        <p className="text-sm font-medium text-blue-300">
                            UNIQUE API ENDPOINTS
                        </p>

                        <div className="mt-3 flex items-end gap-3">
                            <span className="text-6xl font-bold tracking-tight text-white">
                                {totalApis}
                            </span>
                            <span className="mb-2 text-sm text-gray-400">
                                unique backend endpoints
                            </span>
                        </div>

                        <p className="mt-3 text-xs text-gray-500">
                            {totalReferences} frontend API references, including reused endpoints
                        </p>

                        <div className="absolute -right-5 -top-8 text-9xl font-bold text-blue-400/5">
                            #
                        </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#111] p-6">
                        <p className="text-sm font-medium text-gray-400">
                            HTTP METHOD BREAKDOWN
                        </p>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                            {["GET", "POST", "PATCH", "DELETE"].map((method) => (
                                <div
                                    key={method}
                                    className="flex items-center justify-between rounded-xl bg-white/3 px-3 py-3"
                                >
                                    <span className={`rounded-md border px-2 py-1 text-xs font-bold ${methodColors[method]}`}>
                                        {method}
                                    </span>

                                    <span className="text-xl font-semibold">
                                        {methodCounts[method] || 0}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Module counts */}
                <div className="grid gap-3 sm:grid-cols-3">
                    {moduleCounts.map((module) => (
                        <div
                            key={module.name}
                            className="rounded-xl border border-white/10 bg-[#111] p-4"
                        >
                            <p className="text-sm text-gray-400">
                                {module.name}
                            </p>
                            <p className="mt-1 text-2xl font-semibold">
                                {module.count} APIs
                            </p>
                        </div>
                    ))}
                </div>

                {/* Application URLs */}
                <div className="grid gap-4 sm:grid-cols-2">

                    <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                        <p className="text-xs font-semibold tracking-wider text-gray-500">
                            FRONTEND BASE URL
                        </p>

                        <p className="mt-2 break-all font-mono text-sm text-emerald-400">
                            {frontendBaseUrl}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                        <p className="text-xs font-semibold tracking-wider text-gray-500">
                            BACKEND BASE URL
                        </p>

                        <p className="mt-2 break-all font-mono text-sm text-blue-400">
                            {backendBaseUrl}
                        </p>
                    </div>

                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-3 text-xs">
                    <span className="rounded-md bg-emerald-500/10 px-3 py-2 text-emerald-400">
                        Connected / Used
                    </span>
                    <span className="rounded-md bg-yellow-500/10 px-3 py-2 text-yellow-400">
                        Not verified
                    </span>
                    <span className="rounded-md bg-red-500/10 px-3 py-2 text-red-400">
                        Not created / Not used / Not connected
                    </span>
                </div>

                {/* Route Groups */}
                <div className="space-y-5">

                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold">
                            Frontend Sections
                        </h2>

                        <span className="text-sm text-gray-500">
                            {routeGroups.length} sections
                        </span>
                    </div>

                    {routeGroups.map((group, index) => (
                        <section
                            key={group.page}
                            className="overflow-hidden rounded-2xl border border-white/10 bg-[#111] transition hover:border-white/20"
                        >
                            {/* Section Header */}
                            <div className="flex flex-col justify-between gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center">

                                <div className="flex items-center gap-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/5 text-sm font-semibold text-gray-300">
                                        {String(index + 1).padStart(2, "0")}
                                    </div>

                                    <div>
                                        <h3 className="text-base font-semibold text-white">
                                            {group.page}
                                        </h3>

                                        <p className="mt-1 break-all font-mono text-xs text-gray-500">
                                            {group.frontend}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex w-fit items-center gap-3 rounded-xl border border-blue-500/30 bg-blue-500/10 px-5 py-3">
                                    <div className="text-right">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
                                            API References
                                        </p>
                                        <p className="text-2xl font-bold leading-none text-white">
                                            {group.apis.length}
                                        </p>
                                    </div>

                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/20 text-xl text-blue-300">
                                        ↗
                                    </div>
                                </div>
                            </div>

                            {/* API List */}
                            <div className="divide-y divide-white/6">
                                {group.apis.map((item, apiIndex) => (
                                    <div
                                        key={`${item.method}-${item.endpoint}-${apiIndex}`}
                                        className="flex flex-col gap-3 px-5 py-4 transition hover:bg-white/2"
                                    >
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                            <span className={`w-19 shrink-0 rounded-lg border px-3 py-2 text-center text-xs font-bold ${methodColors[item.method]}`}>
                                                {item.method}
                                            </span>

                                            <code className="min-w-0 flex-1 break-all text-sm text-gray-300">
                                                {item.endpoint}
                                            </code>

                                            <button
                                                onClick={() => openFrontendPage(group.frontendPath)}
                                                className="w-fit shrink-0 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                                            >
                                                Open Frontend
                                                <span className="ml-2">↗</span>
                                            </button>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                                            <span className="text-gray-500">
                                                Frontend API:{" "}
                                                <code className="text-gray-300">
                                                    {item.fn}()
                                                </code>
                                            </span>

                                            <span className={getStatusColor(item.pageStatus)}>
                                                {getStatusLabel(item.pageStatus)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>

                {/* Footer */}
                <div className="border-t border-white/10 pt-6 text-center">
                    <p className="text-xs text-gray-600">
                        Private Development Utility · CivicConnect
                    </p>
                </div>

            </div>
        </div>
    )
}

export default ApiRouteMap
