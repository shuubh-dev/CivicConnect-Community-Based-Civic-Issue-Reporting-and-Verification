
import { useState } from "react"
import OrganisationDetails from "./OrganisationDetails"
import BoundaryVerification from "./BoundaryVerification"
import HeadDetails from "./HeadDetails"
import SubscriptionAgreement from "./SubscriptionAgreement"
import ApplicationSuccess from "./ApplicationSuccess"
import { submitOrganisationRequest } from "../../api/organisationRequest.api"

const OrganisationApplicationForm = () => {
    const [formData, setFormData] = useState({
        organisationName: "",
        organisationType: "",
        address: {
            street: "",
            city: "",
            state: "",
            pincode: ""
        },
        boundary: null,
        headDetails: {
            name: "",
            email: "",
            phone: ""
        }
    })

    const [feeAgreement, setFeeAgreement] = useState(false)
    const [authorisation, setAuthorisation] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const [typeError, setTypeError] = useState(false)
    const [loading, setLoading] = useState(false)
    const [submitError, setSubmitError] = useState("")

    const handleOrganisationChange = (e) => {
        const { name, value } = e.target

        setFormData(prev => ({
            ...prev,
            [name]: value,
            ...(name === "organisationName" ? { boundary: null } : {})
        }))

        if (name === "organisationType") {
            setTypeError(false)
        }
    }

    const handleAddressChange = (e) => {
        const { name, value } = e.target

        setFormData(prev => ({
            ...prev,
            address: {
                ...prev.address,
                [name]: value
            },
            boundary: null
        }))
    }

    const handleBoundaryVerified = (boundary) => {
        setFormData(prev => ({
            ...prev,
            boundary
        }))
    }

    const handleHeadChange = (e) => {
        const { name, value } = e.target

        setFormData(prev => ({
            ...prev,
            headDetails: {
                ...prev.headDetails,
                [name]: value
            }
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!formData.organisationType) {
            setTypeError(true)
            return
        }

        if (!formData.boundary) {
            setSubmitError("Please search and verify your organisation boundary.")
            return
        }

        setLoading(true)
        setSubmitError("")

        try {
            await submitOrganisationRequest(formData)

            setSubmitted(true)

        } catch (error) {
            setSubmitError(
                error.response?.data?.message ||
                "Failed to submit application. Please try again."
            )
        } finally {
            setLoading(false)
        }
    }

    if (submitted) {
        return <ApplicationSuccess />
    }

    return (
        <div className="min-h-screen bg-black px-5 py-12 text-white sm:px-8">
            <div className="mx-auto max-w-3xl">

                <header className="mb-10">
                    <div className="mb-3 text-xl font-semibold tracking-tight">
                        civic<span className="text-emerald-500">Connect</span>
                    </div>

                    <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                        Organisation Application
                    </h1>

                    <p className="mt-3 max-w-xl text-neutral-400">
                        Share a few details about your organisation and its
                        primary contact to get started.
                    </p>
                </header>

                <form onSubmit={handleSubmit} className="space-y-6">

                    <OrganisationDetails
                        formData={formData}
                        handleOrganisationChange={handleOrganisationChange}
                        handleAddressChange={handleAddressChange}
                        isBoundaryVerified={Boolean(formData.boundary)}
                    />

                    {typeError && (
                        <p className="text-sm text-red-500">
                            Please select an organisation type.
                        </p>
                    )}

                    <BoundaryVerification
                        formData={formData}
                        onBoundaryVerified={handleBoundaryVerified}
                    />

                    <HeadDetails
                        formData={formData}
                        handleHeadChange={handleHeadChange}
                    />

                    <SubscriptionAgreement
                        feeAgreement={feeAgreement}
                        setFeeAgreement={setFeeAgreement}
                        authorisation={authorisation}
                        setAuthorisation={setAuthorisation}
                    />

                    {submitError && (
                        <p className="text-sm text-red-500">
                            {submitError}
                        </p>
                    )}

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                        <p className="text-xs text-neutral-500">
                            <span className="text-red-500">*</span> Fields marked as required must be completed.
                        </p>

                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-lg bg-emerald-500 px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-black disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? "Submitting..." : "Submit application →"}
                        </button>

                    </div>

                </form>
            </div>
        </div>
    )
}

export default OrganisationApplicationForm
