"use client";
import { useEffect, useState } from "react";
// import { api } from "@/lib/api";
// import { useCart } from "@/lib/cart-store";
import { CartSheet } from "@/components/cart-sheet";
import { Button } from "@/components/ui/button";

export default function MenuPage() {
const add = useCart((s) => s.add);
const [items, setItems] = useState<any[]>([]);

useEffect(() => {
api("/items").then(setItems);
}, []);

return (
<main>
<header className="flex justify-between p-4 border-b">
<h1 className="text-xl font-bold">Menu</h1>
<CartSheet />
</header>

<div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4">
{items.map((item) => (
<div key={item.id} className="border rounded p-3 space-y-3">
<p className="font-semibold">{item.title}</p>
<p>${item.price.toFixed(2)}</p>
<Button
onClick={() => add({ ...item, qty: 1 })}
>
Add to cart
</Button>
</div>
))}
</div>
</main>
);
}