import express from "express";
import cookieParser from "cookie-parser"
import authRoutes from "./modules/user/user.routes.js"
import organisationRequestRoutes from "./modules/organisationRequest/organisationRequest.routes.js"

const app = express();

app.use(express.json());
app.use(cookieParser())

app.use("/api/auth", authRoutes)
app.use("/api/admin/requests", organisationRequestRoutes)

export default app;