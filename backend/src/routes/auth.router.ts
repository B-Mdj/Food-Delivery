import { Router } from "express"
import { register } from "../controller/auth/register.js"
import { login } from "../controller/auth/login.js"
import { me } from "../controller/auth/me.js"
import { forgotPassword } from "../controller/auth/forgot-password.js"
import { resetPassword } from "../controller/auth/reset-password.js"
import { requireAuth } from "../middleware/auth.js"

const AuthRouter = Router()

AuthRouter.post("/register", register)
AuthRouter.post("/login", login)
AuthRouter.get("/me", requireAuth, me)
AuthRouter.post("/forgot-password", forgotPassword)
AuthRouter.post("/reset-password", resetPassword)

export { AuthRouter };
