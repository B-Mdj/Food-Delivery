import "dotenv/config"
import app from "./app.js"
import { prisma } from "./lib/prisma.js"

await prisma.$connect()

const port = Number(process.env.PORT) || 4000

app.listen(port, () => {
  console.log(`Food Delivery API listening on port ${port}`)
})
