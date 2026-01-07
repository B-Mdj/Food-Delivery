"use client";
// import { useCart } from "@/lib/cart-store";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import CheckoutModal from "./checkout-modal";

export function CartSheet() {
const { cart, inc, dec, remove } = useCart();
const [checkoutOpen, setCheckoutOpen] = useState(false);

const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
const shipping = subtotal > 0 ? 0.99 : 0;
const total = subtotal + shipping;

return (
<>
<Sheet>
<SheetTrigger>
<Button variant="secondary">Cart ({cart.length})</Button>
</SheetTrigger>

<SheetContent className="w-full sm:w-105 overflow-y-auto">
<h2 className="font-bold text-lg mb-4">My Cart</h2>

{cart.map((item) => (
<div key={item.id} className="border rounded p-3 space-y-2 mb-4">
<div className="flex justify-between">
<span>{item.title}</span>
<button onClick={() => remove(item.id)}>✕</button>
</div>

<div className="flex justify-between">
<span>${(item.price * item.qty).toFixed(2)}</span>
<div className="space-x-3">
<button onClick={() => dec(item.id)}>-</button>
<span>{item.qty}</span>
<button onClick={() => inc(item.id)}>+</button>
</div>
</div>
</div>
))}

<div className="border rounded p-3 space-y-2">
<p>Items: ${subtotal.toFixed(2)}</p>
<p>Shipping: ${shipping.toFixed(2)}</p>
<p className="font-bold">Total: ${total.toFixed(2)}</p>
</div>

<Button
className="w-full mt-6"
disabled={cart.length === 0}
onClick={() => setCheckoutOpen(true)}
>
Checkout
</Button>
</SheetContent>
</Sheet>

<CheckoutModal open={checkoutOpen} setOpen={setCheckoutOpen} />
</>
);
}

export default CartSheet;