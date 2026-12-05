import crypto from "crypto"

const generateCode = (organisationName, codeType) => {
    if (!organisationName || !["CTZ", "AUTH", "HEAD"].includes(codeType)) {
        throw new Error("Invalid organisation name or code type")
    }

    const prefix = organisationName
        .trim()
        .split(/\s+/)
        .map(word => word[0])
        .join("")
        .toUpperCase()

    const length = codeType === "HEAD" ? 8 : 5

    const randomPart = Array.from(
        { length },
        () => "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[crypto.randomInt(36)]
    ).join("")

    return `${prefix}-${codeType}-${randomPart}`
}

export default generateCode