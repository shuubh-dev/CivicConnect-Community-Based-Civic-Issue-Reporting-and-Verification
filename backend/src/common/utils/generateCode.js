import crypto from "crypto"

const generateCode = () => {
    return crypto.randomBytes(6).toString("hex").toUpperCase()
}

export default generateCode
