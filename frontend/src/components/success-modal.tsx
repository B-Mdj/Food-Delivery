"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function SuccessModal({
open,
setOpen,
}: {
open: boolean;
setOpen: (x: boolean) => void;
}) {
return (
<Dialog open={open} onOpenChange={setOpen}>
<DialogContent className="text-center space-y-4">
<h2 className="text-xl font-bold">
Order placed successfully!
</h2>

<Button
className="w-full"
onClick={() => (window.location.href = "/orders")}
>
View Orders
</Button>
</DialogContent>
</Dialog>
);
}