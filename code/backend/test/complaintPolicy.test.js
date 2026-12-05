import test from "node:test"
import assert from "node:assert/strict"
import { rulesForPriority, priorityForIssue, deadlineFor, VERIFICATION_RULES } from "../src/common/config/complaintPolicy.js"

test("agreed voting thresholds use fixed totals; urgent has no removal threshold", () => {
    for (const [priority, upvotes, downvotes] of [
        ["urgent", 0, null], ["high", 2, 6], ["medium", 4, 12], ["low", 5, 15]
    ]) {
        const rules = rulesForPriority(priority)
        assert.equal(rules.upvotes, upvotes)
        assert.equal(rules.downvotes, downvotes)
    }
    assert.deepEqual(VERIFICATION_RULES, { resolveUpvotes: 5, reopenDownvotes: 10 })
})

test("deadlines match agreed elapsed durations across a month boundary", () => {
    const start = new Date("2026-12-31T23:00:00Z")
    const expected = [
        ["urgent", "2026-12-31T23:15:00.000Z", "2027-01-01T00:00:00.000Z"],
        ["high", "2026-12-31T23:30:00.000Z", "2027-01-01T01:00:00.000Z"],
        ["medium", "2027-01-01T00:00:00.000Z", "2027-01-04T23:00:00.000Z"],
        ["low", "2027-01-01T01:00:00.000Z", "2027-01-06T23:00:00.000Z"]
    ]
    for (const [priority, response, completion] of expected) {
        assert.equal(deadlineFor(priority, "response", start).toISOString(), response)
        assert.equal(deadlineFor(priority, "completion", start).toISOString(), completion)
    }
    assert.equal(start.toISOString(), "2026-12-31T23:00:00.000Z")
})

test("issue mapping normalizes labels and safely defaults unknown categories", () => {
    assert.equal(priorityForIssue(" Exposed live wire "), "urgent")
    assert.equal(priorityForIssue("overflowing-sewage"), "high")
    assert.equal(priorityForIssue("contained_water_leak"), "medium")
    assert.equal(priorityForIssue("litter"), "low")
    assert.equal(priorityForIssue("unmapped issue"), "medium")
    assert.equal(priorityForIssue("constructor"), "medium")
})

test("invalid priority and timer inputs fail rather than silently changing deadlines", () => {
    assert.throws(() => rulesForPriority("constructor"), RangeError)
    assert.throws(() => rulesForPriority("invalid"), RangeError)
    assert.throws(() => priorityForIssue(null), TypeError)
    assert.throws(() => deadlineFor("high", "invalid", new Date()), RangeError)
    assert.throws(() => deadlineFor("high", "response", new Date("invalid")), TypeError)
    assert.throws(() => deadlineFor("high", "response"), TypeError)
    assert.throws(() => deadlineFor("high", "response", new Date(8640000000000000)), RangeError)
})
