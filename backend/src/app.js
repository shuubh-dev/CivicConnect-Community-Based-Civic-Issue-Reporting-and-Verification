import express from "express";
import authRoutes from "./modules/users/user.routes.js"
import cookieParser from "cookie-parser"

const app = express();

app.use(express.json());
app.use(cookieParser())

app.use("/api/auth", authRoutes)

export default app;