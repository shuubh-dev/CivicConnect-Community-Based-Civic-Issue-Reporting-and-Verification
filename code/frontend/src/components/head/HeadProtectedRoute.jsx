
import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { getHead } from "../../api/auth.api"

const HeadProtectedRoute = ({ children }) => {
    const [loading, setLoading] = useState(true)
    const [authenticated, setAuthenticated] = useState(false)

    useEffect(() => {
        const checkHead = async () => {
            try {
                await getHead()
                setAuthenticated(true)
            } catch {
                setAuthenticated(false)
            } finally {
                setLoading(false)
            }
        }

        checkHead()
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

export default HeadProtectedRoute
