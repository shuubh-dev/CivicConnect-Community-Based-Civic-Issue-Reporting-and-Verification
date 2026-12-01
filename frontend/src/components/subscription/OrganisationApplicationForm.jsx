
import { useState } from "react"
import OrganisationDetails from "./OrganisationDetails"
import HeadDetails from "./HeadDetails"
import SubscriptionAgreement from "./SubscriptionAgreement"
import ApplicationSuccess from "./ApplicationSuccess"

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

    const handleOrganisationChange = (e) => {
        const { name, value } = e.target

        setFormData(prev => ({
            ...prev,
            [name]: value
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
            }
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

    const handleSubmit = (e) => {
        e.preventDefault()

        if (!formData.organisationType) {
            setTypeError(true)
            return
        }

        const applicationData = {
            ...formData,
            feeAgreement,
            authorisation
        }

        console.log("Organisation Application Submitted:")
        console.log(applicationData)

        setSubmitted(true)
    }

    if (submitted) {
        return <ApplicationSuccess />
    }

    return (
        <div className="min-h-screen bg-black px-5 py-12 text-white sm:px-8">
            <div className="mx-auto max-w-3xl">

                <header className="mb-10">
                    <p className="mb-3 text-lg font-semibold tracking-wider text-emerald-500">
                        CIVICCONNECT
                    </p>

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
                    />

                    {typeError && (
                        <p className="text-sm text-red-500">
                            Please select an organisation type.
                        </p>
                    )}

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

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                        <p className="text-xs text-neutral-500">
                            <span className="text-red-500">*</span> Fields marked as required must be completed.
                        </p>

                        <button
                            type="submit"
                            className="rounded-lg bg-emerald-500 px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-black"
                        >
                            Submit application →
                        </button>

                    </div>

                </form>
            </div>
        </div>
    )
}

export default OrganisationApplicationForm
