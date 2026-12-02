import express from "express";
import cookieParser from "cookie-parser"
import cors from "cors"

import authRoutes from "./modules/user/user.routes.js"
import organisationRequestRoutes from "./modules/organisationRequest/organisationRequest.routes.js"

const app = express();

app.use(express.json());
app.use(cookieParser())
app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    credentials: true
}))

app.use("/api/auth", authRoutes)
app.use("/api/admin/requests", organisationRequestRoutes)
app.use("/api/organisation-requests", organisationRequestRoutes)

export default app;