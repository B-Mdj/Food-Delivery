import { Router } from "express"
import { createOrder } from "../controller/orders/create-order.js"
import { getMyOrders } from "../controller/orders/get-my-orders.js"
import { getAllOrders } from "../controller/orders/get-all-orders.js"
import { updateOrderStatus } from "../controller/orders/update-order-status.js"
import { requireAuth, requireAdmin } from "../middleware/auth.js"

const OrderRouter = Router()

OrderRouter.post("/", requireAuth, createOrder)
OrderRouter.get("/mine", requireAuth, getMyOrders)
OrderRouter.get("/", requireAuth, requireAdmin, getAllOrders)
OrderRouter.patch("/:id/status", requireAuth, requireAdmin, updateOrderStatus)

export { OrderRouter };
