const stats = [
    {
        title: "Total Organisations",
        value: "120",
        description: "All registered organisations"
    },
    {
        title: "Accepted Organisations",
        value: "95",
        description: "Successfully approved"
    },
    {
        title: "Rejected Organisations",
        value: "25",
        description: "Applications rejected"
    }
]

const pendingRequests = [
    { name: "Galgotias University", type: "University", date: "01 Dec 2026" },
    { name: "ABC Residency", type: "Society", date: "30 Nov 2026" },
    { name: "XYZ College", type: "College", date: "29 Nov 2026" }
]

function Dashboard() {
    return (
        <div>
            <div>
                <h1 className="text-3xl font-semibold">
                    Dashboard Overview
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Welcome to CivicConnect Administration
                </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
                {stats.map((stat) => (
                    <div
                        key={stat.title}
                        className="rounded-xl border border-white/10 bg-[#0d0d0d] p-4"
                    >
                        <p className="text-sm text-gray-400">
                            {stat.title}
                        </p>

                        <h2 className="mt-4 text-4xl font-semibold">
                            {stat.value}
                        </h2>

                        <p className="mt-3 text-xs text-gray-600">
                            {stat.description}
                        </p>
                    </div>
                ))}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">

                <div className="rounded-xl border border-white/10 bg-[#0d0d0d] p-5 lg:col-span-2">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-base font-medium">
                            Pending Requests
                        </h2>

                        <button className="text-xs text-gray-400 hover:text-white">
                            View All
                        </button>
                    </div>

                    <div className="space-y-4">
                        {pendingRequests.map((request) => (
                            <div
                                key={request.name}
                                className="flex items-center justify-between border-b border-white/5 pb-4 last:border-0 last:pb-0"
                            >
                                <div>
                                    <p className="text-sm font-medium">
                                        {request.name}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        {request.type}
                                    </p>
                                </div>

                                <p className="text-xs text-gray-500">
                                    {request.date}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0d0d0d] p-5">
                    <h2 className="text-base font-medium">
                        Revenue Summary
                    </h2>

                    <p className="mt-6 text-xs text-gray-500">
                        Total Revenue
                    </p>

                    <h3 className="mt-2 text-3xl font-semibold">
                        ₹4,20,000
                    </h3>

                    <div className="mt-6 border-t border-white/10 pt-4">
                        <div className="flex justify-between">
                            <span className="text-xs text-gray-500">
                                Transactions
                            </span>
                            <span className="text-sm">28</span>
                        </div>

                        <div className="mt-4 flex justify-between">
                            <span className="text-xs text-gray-500">
                                Average Transaction
                            </span>
                            <span className="text-sm">₹15,000</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default Dashboard