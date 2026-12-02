import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { getAdmin } from "../../api/auth.api"

function AdminProtectedRoute({ children }) {
    const [authenticated, setAuthenticated] = useState(false)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const checkAdmin = async () => {
            try {
                await getAdmin()
                setAuthenticated(true)
            } catch {
                setAuthenticated(false)
            } finally {
                setLoading(false)
            }
        }

        checkAdmin()
    }, [])

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-black text-gray-400">
                Checking authentication...
            </div>
        )
    }

    if (!authenticated) {
        return <Navigate to="/admin/login" replace />
    }

    return children
}

export default AdminProtectedRoute