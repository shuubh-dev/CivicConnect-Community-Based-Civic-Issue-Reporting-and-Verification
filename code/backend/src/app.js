import express from "express";
import cookieParser from "cookie-parser"
import cors from "cors"

import authRoutes from "./modules/user/user.routes.js"
import organisationRequestRoutes from "./modules/organisationRequest/organisationRequest.routes.js"
import authorityRoutes from "./modules/authority/authority.routes.js"
import complaintRoutes from "./modules/complaint/complaint.routes.js"
import taskRoutes from "./modules/task/task.routes.js"
import supervisorRoutes from "./modules/authority/supervisor.routes.js"

const app = express();

app.use(express.json());
app.use(cookieParser())
app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    credentials: true
}))

app.use("/api/auth", authRoutes)
app.use("/api/admin/requests", organisationRequestRoutes)
app.use("/api/organisation-requests", organisationRequestRoutes)
app.use("/api/head/authorities", authorityRoutes)
app.use("/api/head/complaints", complaintRoutes)
app.use("/api/head/tasks", taskRoutes)
app.use("/api/supervisor", supervisorRoutes)

export default app; 