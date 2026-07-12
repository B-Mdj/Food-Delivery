import { Router } from "express"
import { getCategories } from "../controller/categories/get-categories.js"
import { createCategory } from "../controller/categories/create-category.js"
import { requireAuth, requireAdmin } from "../middleware/auth.js"

const CategoryRouter = Router()

CategoryRouter.get("/", getCategories)
CategoryRouter.post("/", requireAuth, requireAdmin, createCategory)

export { CategoryRouter };
