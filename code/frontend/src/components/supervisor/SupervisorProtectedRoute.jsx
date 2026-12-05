
import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { getSupervisor } from "../../api/supervisor.api"

const SupervisorProtectedRoute = ({ children }) => {
    const [loading, setLoading] = useState(true)
    const [authenticated, setAuthenticated] = useState(false)

    useEffect(() => {
        const checkSupervisor = async () => {
            try {
                await getSupervisor()
                setAuthenticated(true)
            } catch {
                setAuthenticated(false)
            } finally {
                setLoading(false)
            }
        }

        checkSupervisor()
    }, [])

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-black text-neutral-400">
                Checking authentication...
            </div>
        )
    }

    if (!authenticated) {
        return <Navigate to="/login" replace />
    }

    return children
}

export default SupervisorProtectedRoute
