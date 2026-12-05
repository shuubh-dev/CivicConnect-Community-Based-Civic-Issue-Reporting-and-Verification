const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export const PRIORITY_RULES = Object.freeze({
    urgent: Object.freeze({ upvotes: 0, downvotes: null, responseMs: 15 * MINUTE, completionMs: HOUR }),
    high: Object.freeze({ upvotes: 2, downvotes: 6, responseMs: 30 * MINUTE, completionMs: 2 * HOUR }),
    medium: Object.freeze({ upvotes: 4, downvotes: 12, responseMs: HOUR, completionMs: 4 * DAY }),
    low: Object.freeze({ upvotes: 5, downvotes: 15, responseMs: 2 * HOUR, completionMs: 6 * DAY })
})

export const VERIFICATION_RULES = Object.freeze({ resolveUpvotes: 5, reopenDownvotes: 10 })

// Initial issue categories, independent of department names. Unknown issues default
// to medium. These rules do not replace image validation or department selection.
export const ISSUE_PRIORITIES = Object.freeze({
    exposed_live_wire: "urgent",
    fire: "urgent",
    gas_leak: "urgent",
    overflowing_sewage: "high",
    major_water_leak: "high",
    power_outage: "high",
    contained_water_leak: "medium",
    broken_streetlight: "medium",
    litter: "low",
    cosmetic_damage: "low"
})

export function priorityForIssue(issueType) {
    if (typeof issueType !== "string") throw new TypeError("Issue type must be a string")
    const key = issueType.trim().toLowerCase().replace(/[\s-]+/g, "_")
    return Object.hasOwn(ISSUE_PRIORITIES, key) ? ISSUE_PRIORITIES[key] : "medium"
}

export function rulesForPriority(priority) {
    if (!Object.hasOwn(PRIORITY_RULES, priority)) throw new RangeError("Unknown complaint priority")
    return PRIORITY_RULES[priority]
}

// Caller supplies the event timestamp explicitly: timer start events will be
// connected to the workflow after their definitions are settled.
export function deadlineFor(priority, timer, startedAt) {
    const rules = rulesForPriority(priority)
    if (!["response", "completion"].includes(timer)) throw new RangeError("Unknown timer")
    if (!(startedAt instanceof Date) || !Number.isFinite(startedAt.getTime())) {
        throw new TypeError("A valid start Date is required")
    }
    const deadline = new Date(startedAt.getTime() + rules[`${timer}Ms`])
    if (!Number.isFinite(deadline.getTime())) throw new RangeError("Deadline is out of range")
    return deadline
}
