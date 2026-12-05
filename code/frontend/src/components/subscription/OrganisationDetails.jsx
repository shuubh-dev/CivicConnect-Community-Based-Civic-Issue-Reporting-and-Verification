
import { useState } from "react"

const OrganisationDetails = ({
    formData,
    handleOrganisationChange,
    handleAddressChange,
    isBoundaryVerified
}) => {
    const [typeOpen, setTypeOpen] = useState(false)

    const inputStyle = "w-full rounded-lg border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"

    const labelStyle = "mb-2 block text-sm font-medium text-neutral-200"

    const organisationTypes = [
        "college",
        "university",
        "society",
        "hostel",
        "apartment",
        "other"
    ]

    return (
        <section className="rounded-2xl border border-neutral-800 p-6 sm:p-8">

            <div className="mb-7 border-b border-neutral-800 pb-5">
                <p className="mb-2 text-xs font-semibold tracking-widest text-emerald-500">
                    01
                </p>

                <h2 className="text-xl font-semibold">
                    Organisation details
                </h2>

                <p className="mt-1 text-sm text-neutral-400">
                    Tell us about the group or community applying.
                </p>

                {isBoundaryVerified && (
                    <p className="mt-3 text-sm text-emerald-500">
                        ✓ Organisation details locked after boundary verification.
                    </p>
                )}
            </div>

            <div className="space-y-5">

                <div>
                    <label className={labelStyle}>
                        Organisation name <span className="text-red-500">*</span>
                    </label>

                    <input
                        type="text"
                        name="organisationName"
                        placeholder="e.g. Greenview Residents Association"
                        value={formData.organisationName}
                        onChange={handleOrganisationChange}
                        className={inputStyle}
                        disabled={isBoundaryVerified}
                        required
                    />
                </div>

                <div className="relative">
                    <label className={labelStyle}>
                        Organisation type <span className="text-red-500">*</span>
                    </label>

                    <button
                        type="button"
                        onClick={() => {
                            if (!isBoundaryVerified) {
                                setTypeOpen(prev => !prev)
                            }
                        }}
                        disabled={isBoundaryVerified}
                        aria-expanded={typeOpen}
                        className={`${inputStyle} flex items-center justify-between text-left`}
                    >
                        <span className={formData.organisationType ? "text-white capitalize" : "text-neutral-500"}>
                            {formData.organisationType || "Select organisation type"}
                        </span>

                        <svg
                            className={`h-4 w-4 shrink-0 transition-transform ${typeOpen ? "rotate-180" : ""}`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path d="m6 9 6 6 6-6" />
                        </svg>
                    </button>

                    {typeOpen && !isBoundaryVerified && (
                        <div className="absolute left-0 top-full z-50 mt-1 w-full overflow-hidden rounded-lg border border-neutral-700 bg-neutral-950 shadow-xl">
                            {organisationTypes.map(type => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => {
                                        handleOrganisationChange({
                                            target: {
                                                name: "organisationType",
                                                value: type
                                            }
                                        })
                                        setTypeOpen(false)
                                    }}
                                    className={`block w-full px-4 py-3 text-left text-sm capitalize transition hover:bg-emerald-500/10 hover:text-emerald-400 ${
                                        formData.organisationType === type
                                            ? "bg-emerald-500/10 text-emerald-400"
                                            : "text-neutral-300"
                                    }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    )}

                    {!formData.organisationType && (
                        <input
                            type="text"
                            tabIndex={-1}
                            required
                            value=""
                            onChange={() => {}}
                            onInvalid={e => e.preventDefault()}
                            className="pointer-events-none absolute bottom-0 left-0 h-px w-px opacity-0"
                            aria-label="Organisation type validation"
                        />
                    )}
                </div>

                <div>
                    <label className={labelStyle}>
                        Street address <span className="text-red-500">*</span>
                    </label>

                    <input
                        type="text"
                        name="street"
                        placeholder="Building, street, or locality"
                        value={formData.address.street}
                        onChange={handleAddressChange}
                        className={inputStyle}
                        disabled={isBoundaryVerified}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <label className={labelStyle}>
                            City <span className="text-red-500">*</span>
                        </label>

                        <input
                            type="text"
                            name="city"
                            placeholder="City"
                            value={formData.address.city}
                            onChange={handleAddressChange}
                            className={inputStyle}
                            disabled={isBoundaryVerified}
                            required
                        />
                    </div>

                    <div>
                        <label className={labelStyle}>
                            State <span className="text-red-500">*</span>
                        </label>

                        <input
                            type="text"
                            name="state"
                            placeholder="State"
                            value={formData.address.state}
                            onChange={handleAddressChange}
                            className={inputStyle}
                            disabled={isBoundaryVerified}
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className={labelStyle}>
                        PIN code <span className="text-red-500">*</span>
                    </label>

                    <input
                        type="text"
                        name="pincode"
                        placeholder="Postal or PIN code"
                        value={formData.address.pincode}
                        onChange={handleAddressChange}
                        className={inputStyle}
                        disabled={isBoundaryVerified}
                        pattern="[1-9][0-9]{5}"
                        maxLength={6}
                        required
                    />
                </div>

            </div>
        </section>
    )
}

export default OrganisationDetails
