import { useEffect, useState } from "react"
import { getAdmin } from "../../api/auth.api"

function Profile() {
    const [admin, setAdmin] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        const fetchAdmin = async () => {
            try {
                const response = await getAdmin()
                setAdmin(response.admin)
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to load admin profile"
                )
            } finally {
                setLoading(false)
            }
        }

        fetchAdmin()
    }, [])

    if (loading) {
        return (
            <p className="text-sm text-gray-400">
                Loading profile...
            </p>
        )
    }

    if (error) {
        return (
            <p className="text-sm text-red-400">
                {error}
            </p>
        )
    }

    if (!admin) return null

    return (
        <div>
            <h1 className="text-3xl font-semibold">
                Admin Profile
            </h1>

            <p className="mt-2 text-sm text-gray-500">
                Your CivicConnect administrator account
            </p>

            <div className="mt-10 max-w-2xl rounded-xl border border-white/10 bg-[#0d0d0d] p-6">
                <div className="flex items-center gap-5 border-b border-white/10 pb-6">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-2xl font-semibold">
                        {admin.name?.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold">
                            {admin.name}
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Platform Administrator
                        </p>
                    </div>
                </div>

                <div className="mt-6 space-y-6">
                    <ProfileField
                        label="Full Name"
                        value={admin.name}
                    />

                    <ProfileField
                        label="Email Address"
                        value={admin.email}
                    />

                    <ProfileField
                        label="Platform Role"
                        value={admin.role}
                    />

                    <ProfileField
                        label="Admin ID"
                        value={admin.id}
                    />
                </div>
            </div>
        </div>
    )
}

function ProfileField({ label, value }) {
    return (
        <div>
            <p className="text-xs text-gray-500">
                {label}
            </p>

            <p className="mt-2 text-sm text-gray-200">
                {value || "—"}
            </p>
        </div>
    )
}

export default Profile