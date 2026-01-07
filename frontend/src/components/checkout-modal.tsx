"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
// import { api } from "@/lib/api";
// import { useCart } from "@/lib/cart-store";
import { SuccessModal } from "./success-modal";

export default function CheckoutModal({
open,
setOpen,
}: {
open: boolean;
setOpen: (x: boolean) => void;
}) {
const { cart, clear } = useCart();
const [address, setAddress] = useState("");
const [success, setSuccess] = useState(false);

const handleCheckout = async () => {
await api("/orders", {
method: "POST",
body: JSON.stringify({
items: cart,
address,
}),
});

clear();
setOpen(false);
setSuccess(true);
};

return (
<>
<Dialog open={open} onOpenChange={setOpen}>
<DialogContent className="space-y-4">
<h2 className="font-bold text-lg">Delivery address</h2>

<Input
placeholder="Enter complete address"
value={address}
onChange={(e) => setAddress(e.target.value)}
/>

<Button className="w-full" onClick={handleCheckout}>
Confirm Order
</Button>
</DialogContent>
</Dialog>

<SuccessModal open={success} setOpen={setSuccess} />
</>
);
}