"use client";
// import { api } from "@/lib/api";
// import { useOrders } from "@/lib/order-store";
import { useEffect } from "react";

export default function OrdersPage() {
const { orders, setOrders } = useOrders();

useEffect(() => {
api("/orders").then(setOrders);
}, []);

return (
<main className="p-8 space-y-4 max-w-xl mx-auto">
<h1 className="text-xl font-bold mb-4">Order history</h1>

{orders.length === 0 && (
<p>No orders yet</p>
)}

{orders.map((o) => (
<div
key={o.id}
className="border rounded p-4 space-y-2"
>
<p>Order #{o.id}</p>
<p>Total: ${o.total.toFixed(2)}</p>
<p>{new Date(o.createdAt).toLocaleDateString()}</p>
</div>
))}
</main>
);
}