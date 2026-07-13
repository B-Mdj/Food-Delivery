import express from "express"
import cors from "cors"
import { FoodRouter } from "./routes/food.router.js"
import { AuthRouter } from "./routes/auth.router.js"
import { CategoryRouter } from "./routes/category.router.js"
import { OrderRouter } from "./routes/order.router.js"
import { errorHandler } from "./middleware/error-handler.js"

const app = express()

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }))
app.use(express.json())

app.use("/auth", AuthRouter)
app.use("/foods", FoodRouter)
app.use("/categories", CategoryRouter)
app.use("/orders", OrderRouter)

app.use(errorHandler)

export default app
