
import { useEffect, useState } from "react"

import {
    getAuthorities,
    createAuthority,
    updateAuthority,
    assignSupervisor,
    updatePendingSupervisor,
    removeSupervisor
} from "../../api/head.api"

function Authorities() {
    const [authorities, setAuthorities] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")

    const [modal, setModal] = useState(null)
    const [selectedAuthority, setSelectedAuthority] = useState(null)
    const [submitting, setSubmitting] = useState(false)

    const [form, setForm] = useState({
        name: "",
        description: "",
        email: "",
        phone: "",
        staffCode: ""
    })

    // Fetch authorities
    const fetchAuthorities = async () => {
        try {
            setLoading(true)
            setError("")

            const data = await getAuthorities()
            setAuthorities(data.authorities || [])
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load authorities."
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchAuthorities()
    }, [])

    // Reset form
    const resetForm = () => {
        setForm({
            name: "",
            description: "",
            email: "",
            phone: "",
            staffCode: ""
        })
    }

    // Open create authority modal
    const openCreateModal = () => {
        setSelectedAuthority(null)
        resetForm()
        setError("")
        setSuccess("")
        setModal("create")
    }

    // Open edit authority modal
    const openEditModal = (authority) => {
        setSelectedAuthority(authority)

        setForm({
            name: authority.name || "",
            description: authority.description || "",
            email: "",
            phone: "",
            staffCode: ""
        })

        setError("")
        setSuccess("")
        setModal("edit")
    }

    // Open assign supervisor modal
    const openSupervisorModal = (authority) => {
        setSelectedAuthority(authority)
        resetForm()
        setError("")
        setSuccess("")
        setModal("supervisor")
    }

    // Open edit supervisor modal
    const openEditSupervisorModal = (authority) => {
        setSelectedAuthority(authority)

        setForm({
            name: authority.supervisor.name || "",
            description: "",
            email: authority.supervisor.email || "",
            phone: authority.supervisor.phone || "",
            staffCode: ""
        })

        setError("")
        setSuccess("")
        setModal("editSupervisor")
    }

    // Close modal
    const closeModal = () => {
        if (submitting) return

        setModal(null)
        setSelectedAuthority(null)
        setError("")
        resetForm()
    }

    // Handle input changes
    const handleChange = (e) => {
        setForm((previous) => ({
            ...previous,
            [e.target.name]: e.target.value
        }))
    }

    // Handle all modal submissions
    const handleSubmit = async (e) => {
        e.preventDefault()

        setError("")
        setSuccess("")

        try {
            setSubmitting(true)

            // Create authority
            if (modal === "create") {
                if (!form.name.trim()) {
                    setError("Authority name is required.")
                    return
                }

                await createAuthority({
                    name: form.name.trim(),
                    description: form.description.trim()
                })

                setSuccess("Authority created successfully.")
            }

            // Edit authority
            else if (modal === "edit") {
                if (!form.name.trim()) {
                    setError("Authority name is required.")
                    return
                }

                await updateAuthority(selectedAuthority._id, {
                    name: form.name.trim(),
                    description: form.description.trim()
                })

                setSuccess("Authority updated successfully.")
            }

            // Assign new supervisor
            else if (modal === "supervisor") {
                if (
                    !form.name.trim() ||
                    !form.email.trim() ||
                    !form.staffCode.trim()
                ) {
                    setError(
                        "Supervisor name, email and staff code are required."
                    )
                    return
                }

                await assignSupervisor(selectedAuthority._id, {
                    name: form.name.trim(),
                    email: form.email.trim(),
                    phone: form.phone.trim(),
                    staffCode: form.staffCode.trim()
                })

                setSuccess("Supervisor invitation sent successfully.")
            }

            // Edit pending supervisor
            else if (modal === "editSupervisor") {
                if (
                    !form.name.trim() ||
                    !form.email.trim() ||
                    !form.staffCode.trim()
                ) {
                    setError(
                        "Name, email and staff code are required."
                    )
                    return
                }

                await updatePendingSupervisor(selectedAuthority._id, {
                    name: form.name.trim(),
                    email: form.email.trim(),
                    phone: form.phone.trim(),
                    staffCode: form.staffCode.trim()
                })

                setSuccess(
                    "Supervisor details updated and new invitation sent successfully."
                )
            }

            setModal(null)
            setSelectedAuthority(null)
            resetForm()

            await fetchAuthorities()

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong. Please try again."
            )
        } finally {
            setSubmitting(false)
        }
    }

    // Remove supervisor
    const handleRemoveSupervisor = async (authority) => {
        const confirmed = window.confirm(
            `Are you sure you want to remove ${authority.supervisor.name} from ${authority.name}? This will revoke their access to this authority.`
        )

        if (!confirmed) return

        try {
            setError("")
            setSuccess("")

            await removeSupervisor(authority._id)

            setSuccess("Supervisor removed successfully.")

            await fetchAuthorities()

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to remove supervisor."
            )
        }
    }

    // Status styles
    const getStatusStyle = (status) => {
        if (status === "active") {
            return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
        }

        if (status === "pending") {
            return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
        }

        return "bg-gray-500/10 text-gray-400 border-gray-500/20"
    }

    return (
        <div className="space-y-8">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-3xl font-semibold">
                        Authorities
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Manage departments and their supervisors.
                    </p>
                </div>

                <button
                    onClick={openCreateModal}
                    className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-medium text-black transition hover:bg-emerald-400"
                >
                    + Create Authority
                </button>
            </div>

            {/* Success Message */}
            {success && (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
                    {success}
                </div>
            )}

            {/* Error Message */}
            {error && !modal && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid gap-4 sm:grid-cols-3">

                <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                    <p className="text-sm text-gray-400">
                        Total Authorities
                    </p>

                    <p className="mt-3 text-3xl font-semibold">
                        {authorities.length}
                    </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                    <p className="text-sm text-gray-400">
                        Active Authorities
                    </p>

                    <p className="mt-3 text-3xl font-semibold text-emerald-400">
                        {authorities.filter(
                            a => a.status === "active"
                        ).length}
                    </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                    <p className="text-sm text-gray-400">
                        Supervisors Assigned
                    </p>

                    <p className="mt-3 text-3xl font-semibold">
                        {authorities.filter(
                            a => a.supervisor
                        ).length}
                    </p>
                </div>

            </div>

            {/* Authorities List */}
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111]">

                <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
                    <h2 className="font-medium">
                        All Authorities
                    </h2>

                    <button
                        onClick={fetchAuthorities}
                        disabled={loading}
                        className="text-sm text-gray-400 hover:text-white disabled:opacity-50"
                    >
                        {loading ? "Refreshing..." : "Refresh"}
                    </button>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-gray-400">
                        Loading authorities...
                    </div>
                ) : authorities.length === 0 ? (
                    <div className="p-12 text-center">

                        <p className="text-lg font-medium">
                            No authorities found
                        </p>

                        <p className="mt-2 text-sm text-gray-400">
                            Create your first authority to get started.
                        </p>

                    </div>
                ) : (

                    <div className="divide-y divide-white/10">

                        {authorities.map((authority) => (

                            <div
                                key={authority._id}
                                className="flex flex-col justify-between gap-5 p-6 lg:flex-row lg:items-center"
                            >

                                {/* Authority Details */}
                                <div className="min-w-0 flex-1">

                                    <div className="flex flex-wrap items-center gap-3">

                                        <h3 className="text-lg font-medium">
                                            {authority.name}
                                        </h3>

                                        <span
                                            className={`rounded-full border px-3 py-1 text-xs capitalize ${getStatusStyle(authority.status)}`}
                                        >
                                            {authority.status || "unknown"}
                                        </span>

                                    </div>

                                    <p className="mt-2 text-sm text-gray-400">
                                        {authority.description ||
                                            "No description provided."}
                                    </p>

                                    {/* Supervisor Details */}
                                    <div className="mt-4">

                                        {authority.supervisor ? (

                                            <div className="text-sm">

                                                <p className="text-gray-300">
                                                    Supervisor:{" "}

                                                    <span className="font-medium text-white">
                                                        {authority.supervisor.name}
                                                    </span>
                                                </p>

                                                <p className="mt-1 text-gray-500">
                                                    {authority.supervisor.email}
                                                </p>

                                                {authority.supervisor.phone && (
                                                    <p className="mt-1 text-gray-500">
                                                        {authority.supervisor.phone}
                                                    </p>
                                                )}

                                                <span
                                                    className={`mt-2 inline-block rounded-full border px-2.5 py-1 text-xs capitalize ${getStatusStyle(authority.supervisor.status)}`}
                                                >
                                                    {authority.supervisor.status || "unknown"}
                                                </span>

                                            </div>

                                        ) : (

                                            <p className="text-sm text-yellow-400">
                                                No supervisor assigned
                                            </p>

                                        )}

                                    </div>

                                </div>

                                {/* Actions */}
                                <div className="flex flex-wrap gap-3">

                                    <button
                                        onClick={() => openEditModal(authority)}
                                        className="rounded-lg border border-white/15 px-4 py-2 text-sm text-gray-300 transition hover:border-white/40 hover:text-white"
                                    >
                                        Edit Authority
                                    </button>

                                    {!authority.supervisor ? (

                                        <button
                                            onClick={() => openSupervisorModal(authority)}
                                            className="rounded-lg border border-emerald-500/30 px-4 py-2 text-sm text-emerald-400 transition hover:bg-emerald-500/10"
                                        >
                                            Assign Supervisor
                                        </button>

                                    ) : (

                                        <>

                                            {/* Edit only pending supervisors */}
                                            {authority.supervisor.status === "pending" && (

                                                <button
                                                    onClick={() => openEditSupervisorModal(authority)}
                                                    className="rounded-lg border border-blue-500/30 px-4 py-2 text-sm text-blue-400 transition hover:bg-blue-500/10"
                                                >
                                                    Edit Supervisor
                                                </button>

                                            )}

                                            {/* Remove supervisor */}
                                            <button
                                                onClick={() => handleRemoveSupervisor(authority)}
                                                className="rounded-lg border border-red-500/30 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
                                            >
                                                Remove Supervisor
                                            </button>

                                        </>

                                    )}

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>

            {/* Modal */}
            {modal && (

                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4">

                    <div className="my-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#151515] p-6 shadow-2xl">

                        {/* Modal Header */}
                        <div className="mb-6 flex items-center justify-between">

                            <div>

                                <h2 className="text-xl font-semibold">

                                    {modal === "create" && "Create Authority"}

                                    {modal === "edit" && "Edit Authority"}

                                    {modal === "supervisor" && "Assign Supervisor"}

                                    {modal === "editSupervisor" && "Edit Supervisor"}

                                </h2>

                                {(modal === "supervisor" ||
                                    modal === "editSupervisor") && (

                                    <p className="mt-1 text-sm text-gray-400">
                                        {selectedAuthority?.name}
                                    </p>

                                )}

                            </div>

                            <button
                                onClick={closeModal}
                                disabled={submitting}
                                className="text-xl text-gray-400 hover:text-white disabled:opacity-50"
                            >
                                ×
                            </button>

                        </div>

                        {/* Modal Error */}
                        {error && (

                            <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                                {error}
                            </div>

                        )}

                        {/* Form */}
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-4"
                        >

                            {/* Authority Form */}
                            {modal === "create" || modal === "edit" ? (

                                <>

                                    <div>

                                        <label className="mb-2 block text-sm text-gray-300">
                                            Authority Name
                                        </label>

                                        <input
                                            name="name"
                                            value={form.name}
                                            onChange={handleChange}
                                            placeholder="e.g. Cleaning & Sanitation"
                                            required
                                            className="w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-emerald-500"
                                        />

                                    </div>

                                    <div>

                                        <label className="mb-2 block text-sm text-gray-300">
                                            Description
                                        </label>

                                        <textarea
                                            name="description"
                                            value={form.description}
                                            onChange={handleChange}
                                            rows="3"
                                            placeholder="Describe the authority's responsibilities..."
                                            className="w-full resize-none rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-emerald-500"
                                        />

                                    </div>

                                </>

                            ) : (

                                /* Supervisor Form */

                                <>

                                    <div>

                                        <label className="mb-2 block text-sm text-gray-300">
                                            Supervisor Name
                                        </label>

                                        <input
                                            name="name"
                                            value={form.name}
                                            onChange={handleChange}
                                            placeholder="Full name"
                                            required
                                            className="w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-emerald-500"
                                        />

                                    </div>

                                    <div>

                                        <label className="mb-2 block text-sm text-gray-300">
                                            Email Address
                                        </label>

                                        <input
                                            type="email"
                                            name="email"
                                            value={form.email}
                                            onChange={handleChange}
                                            placeholder="supervisor@example.com"
                                            required
                                            className="w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-emerald-500"
                                        />

                                    </div>

                                    <div>

                                        <label className="mb-2 block text-sm text-gray-300">
                                            Phone Number (Optional)
                                        </label>

                                        <input
                                            name="phone"
                                            value={form.phone}
                                            onChange={handleChange}
                                            placeholder="Phone number"
                                            className="w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-emerald-500"
                                        />

                                    </div>

                                    <div>

                                        <label className="mb-2 block text-sm text-gray-300">
                                            Organisation Staff Code
                                        </label>

                                        <input
                                            type="password"
                                            name="staffCode"
                                            value={form.staffCode}
                                            onChange={handleChange}
                                            placeholder="Enter staff code"
                                            required
                                            className="w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-emerald-500"
                                        />

                                        <p className="mt-2 text-xs text-gray-500">
                                            Required to authorise this supervisor invitation.
                                        </p>

                                    </div>

                                </>

                            )}

                            {/* Modal Actions */}
                            <div className="flex justify-end gap-3 pt-4">

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={submitting}
                                    className="rounded-xl border border-white/15 px-5 py-3 text-sm text-gray-300 hover:bg-white/5 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-medium text-black transition hover:bg-emerald-400 disabled:opacity-50"
                                >

                                    {submitting
                                        ? "Please wait..."
                                        : modal === "create"
                                            ? "Create Authority"
                                            : modal === "edit"
                                                ? "Save Changes"
                                                : modal === "supervisor"
                                                    ? "Send Invitation"
                                                    : "Update & Resend Invitation"}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    )
}

export default Authorities
