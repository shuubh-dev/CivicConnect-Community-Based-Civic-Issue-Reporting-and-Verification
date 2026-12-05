
const SubscriptionAgreement = ({
    feeAgreement,
    setFeeAgreement,
    authorisation,
    setAuthorisation
}) => {
    return (
        <section className="rounded-2xl border border-emerald-900/70 bg-emerald-950/20 p-6 sm:p-8">

            <h2 className="text-lg font-semibold">
                Subscription Agreement
            </h2>

            <p className="mt-3 text-sm leading-6 text-neutral-300">
                By submitting this application, you agree to pay a
                subscription fee of{" "}
                <span className="font-semibold text-emerald-400">
                    ₹15,000
                </span>{" "}
                to CivicConnect upon approval of your organisation.
            </p>

            <div className="mt-6 space-y-4 border-t border-emerald-900/60 pt-5">

                <label className="flex cursor-pointer items-start gap-3 text-sm text-neutral-200">
                    <input
                        type="checkbox"
                        checked={feeAgreement}
                        onChange={e => setFeeAgreement(e.target.checked)}
                        className="mt-1 h-4 w-4 shrink-0 accent-emerald-500"
                        required
                    />

                    <span>
                        I agree to pay the subscription fee of ₹15,000
                        to CivicConnect upon approval.
                    </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3 text-sm text-neutral-200">
                    <input
                        type="checkbox"
                        checked={authorisation}
                        onChange={e => setAuthorisation(e.target.checked)}
                        className="mt-1 h-4 w-4 shrink-0 accent-emerald-500"
                        required
                    />

                    <span>
                        I confirm that the information provided is
                        correct and I am authorised to submit this
                        application on behalf of the organisation.
                    </span>
                </label>

            </div>
        </section>
    )
}

export default SubscriptionAgreement
