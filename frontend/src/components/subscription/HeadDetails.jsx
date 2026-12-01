
const HeadDetails = ({ formData, handleHeadChange }) => {
    const inputStyle = "w-full rounded-lg border border-neutral-700 bg-neutral-950 px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"

    const labelStyle = "mb-2 block text-sm font-medium text-neutral-200"

    return (
        <section className="rounded-2xl border border-neutral-800 p-6 sm:p-8">

            <div className="mb-7 border-b border-neutral-800 pb-5">
                <p className="mb-2 text-xs font-semibold tracking-widest text-emerald-500">
                    02
                </p>

                <h2 className="text-xl font-semibold">
                    Head details
                </h2>

                <p className="mt-1 text-sm text-neutral-400">
                    Add the primary contact for this application.
                </p>
            </div>

            <div className="space-y-5">

                <div>
                    <label className={labelStyle}>
                        Full name <span className="text-red-500">*</span>
                    </label>

                    <input
                        type="text"
                        name="name"
                        placeholder="Primary contact's full name"
                        value={formData.headDetails.name}
                        onChange={handleHeadChange}
                        className={inputStyle}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                    <div>
                        <label className={labelStyle}>
                            Email address <span className="text-red-500">*</span>
                        </label>

                        <input
                            type="email"
                            name="email"
                            placeholder="name@example.com"
                            value={formData.headDetails.email}
                            onChange={handleHeadChange}
                            className={inputStyle}
                            required
                        />
                    </div>

                    <div>
                        <label className={labelStyle}>
                            Phone number <span className="text-red-500">*</span>
                        </label>

                        <input
                            type="tel"
                            name="phone"
                            placeholder="10-digit phone number"
                            value={formData.headDetails.phone}
                            onChange={handleHeadChange}
                            className={inputStyle}
                            pattern="[6-9][0-9]{9}"
                            maxLength={10}
                            required
                        />
                    </div>

                </div>
            </div>
        </section>
    )
}

export default HeadDetails
