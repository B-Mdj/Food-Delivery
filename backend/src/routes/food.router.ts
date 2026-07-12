import { Router } from "express"
import { createFood } from "../controller/foods/create-food.js"
import { getFoods } from "../controller/foods/get-foods.js"
import { updateFood } from "../controller/foods/update-food.js"
import { deleteFood } from "../controller/foods/delete-food.js"
import { uploadImage } from "../controller/foods/upload-image.js"
import { requireAuth, requireAdmin } from "../middleware/auth.js"
import { upload } from "../middleware/upload.js"

const FoodRouter = Router()

FoodRouter.get("/", getFoods)
FoodRouter.post("/", requireAuth, requireAdmin, createFood)
FoodRouter.patch("/:id", requireAuth, requireAdmin, updateFood)
FoodRouter.delete("/:id", requireAuth, requireAdmin, deleteFood)
FoodRouter.post("/upload", requireAuth, requireAdmin, upload.single("image"), uploadImage)

export {FoodRouter};
