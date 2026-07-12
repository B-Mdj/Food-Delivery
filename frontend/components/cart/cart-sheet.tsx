"use client";

import { ReactNode, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { useCart } from "./cart-context";
import { useAuth } from "@/lib/auth-context";
import type { OrderStatus } from "@/lib/types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ShoppingCart, X } from "lucide-react";

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  preparing: "Preparing",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const STATUS_CLASSES: Record<OrderStatus, string> = {
  pending: "bg-yellow-500/20 text-yellow-300",
  preparing: "bg-blue-500/20 text-blue-300",
  delivered: "bg-green-500/20 text-green-300",
  cancelled: "bg-red-500/20 text-red-300",
};

export function CartSheet({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const isLoggedIn = !!user;

  const {
    items,
    removeItem,
    updateQuantity,
    total,
    shipping,
    orderHistory,
    placeOrder,
    deliveryAddress: address,
    setDeliveryAddress: setAddress,
  } = useCart();

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"cart" | "order">("cart");
  const [addressError, setAddressError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loginDialogOpen, setLoginDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const hasItems = items.length > 0;
  const grandTotal = hasItems ? total + shipping : 0;

  const handleCheckout = async () => {
    setAddressError(false);

    if (!hasItems) return;

    if (!isLoggedIn) {
      setLoginDialogOpen(true);
      return;
    }

    if (!address.trim()) {
      setAddressError(true);
      toast.error("Please complete your address");
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder(address);
      if (order) {
        setSuccessDialogOpen(true);
        setActiveTab("order");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not place order");
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuantityChange = (id: string, quantity: number) => {
    if (quantity < 1) return;
    updateQuantity(id, quantity);
  };

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>{children}</SheetTrigger>
        <SheetContent
          side="right"
          className="flex h-full w-full max-w-md flex-col border-0 bg-[#3a3a3a] p-0 text-white sm:max-w-lg"
        >
          <SheetHeader className="flex flex-row items-center justify-between border-b border-white/10 px-6 py-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <ShoppingCart className="h-4 w-4" />
              <SheetTitle className="text-sm font-semibold">
                Order detail
              </SheetTitle>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/20"
            >
              <X className="h-4 w-4" />
            </button>
          </SheetHeader>

          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as "cart" | "order")}
            className="flex h-full flex-col"
          >
            <div className="border-b border-white/10 px-6 pt-4">
              <TabsList className="grid h-9 w-full grid-cols-2 rounded-full bg-black/30 text-xs">
                <TabsTrigger
                  value="cart"
                  className="rounded-full data-[state=active]:bg-[#ff4b3a] data-[state=active]:text-white"
                >
                  Cart
                </TabsTrigger>
                <TabsTrigger
                  value="order"
                  className="rounded-full data-[state=active]:bg-[#ff4b3a] data-[state=active]:text-white"
                >
                  Order
                </TabsTrigger>
              </TabsList>
            </div>

            {/* CART TAB */}
            <TabsContent
              value="cart"
              className="flex flex-1 flex-col px-6 pb-6 pt-4"
            >
              <div className="mb-3 text-sm font-semibold">My cart</div>

              {hasItems ? (
                <ScrollArea className="mb-4 flex-1 rounded-2xl bg-[#2f2f2f] p-3">
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-2xl bg-[#3c3c3c] p-3"
                      >
                        <div className="relative h-16 w-16 overflow-hidden rounded-xl bg-black/20">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex flex-1 flex-col text-[11px] leading-tight">
                          <div className="mb-1 text-[12px] font-semibold text-white">
                            {item.name}
                          </div>
                          <div className="mb-2 text-[10px] text-neutral-400 line-clamp-1">
                            {item.description}
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  handleQuantityChange(
                                    item.id,
                                    item.quantity - 1
                                  )
                                }
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-black/40 text-xs"
                              >
                                -
                              </button>
                              <span className="w-6 text-center text-xs font-semibold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleQuantityChange(
                                    item.id,
                                    item.quantity + 1
                                  )
                                }
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-black/40 text-xs"
                              >
                                +
                              </button>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-semibold text-white">
                                ${(item.price * item.quantity).toFixed(2)}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/30 text-xs"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="mb-4 flex flex-1 items-center justify-center rounded-2xl bg-[#2f2f2f] p-6 text-center text-xs text-neutral-400">
                  <div>
                    <div className="mb-2 text-sm font-semibold">
                      Your cart is empty
                    </div>
                    <div className="text-xs">
                      Hungry? Add some delicious dishes to your cart and
                      satisfy your cravings!
                    </div>
                  </div>
                </div>
              )}

              {/* Delivery location */}
              <div className="mb-2 text-sm font-semibold">
                Delivery location
              </div>
              <div className="mb-4 rounded-2xl bg-[#2f2f2f] p-3">
                <Input
                  placeholder="Please share your complete address"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    setAddressError(false);
                  }}
                  className={`h-10 border text-xs text-white placeholder:text-neutral-500 ${
                    addressError
                      ? "border-red-500"
                      : "border-transparent focus-visible:border-white/40"
                  } bg-transparent`}
                />
                {addressError && (
                  <p className="mt-1 text-[10px] text-red-400">
                    Please complete your address
                  </p>
                )}
              </div>

              {/* Payment info */}
              <div className="mb-2 text-sm font-semibold">Payment info</div>
              <div className="mb-4 rounded-2xl bg-[#2f2f2f] p-3 text-xs">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-neutral-400">Items</span>
                  <span className="font-semibold">
                    ${total.toFixed(2)}
                  </span>
                </div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-neutral-400">Shipping</span>
                  <span className="font-semibold">
                    {shipping > 0 ? `$${shipping.toFixed(2)}` : "$0.00"}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-dashed border-neutral-600 pt-2">
                  <span className="text-neutral-400">Total</span>
                  <span className="font-semibold">
                    ${grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              <Button
                disabled={!hasItems || submitting}
                onClick={handleCheckout}
                className="mt-auto h-11 w-full rounded-full bg-[#ff4b3a] text-sm font-semibold text-white disabled:bg-neutral-500"
              >
                {submitting ? "Placing order…" : "Checkout"}
              </Button>
            </TabsContent>

            {/* ORDER TAB */}
            <TabsContent
              value="order"
              className="flex flex-1 flex-col px-6 pb-6 pt-4"
            >
              <div className="mb-3 text-sm font-semibold">
                Order history
              </div>

              {orderHistory.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-2xl bg-[#2f2f2f] p-6 text-center text-xs text-neutral-400">
                  <div>
                    <div className="mb-2 text-sm font-semibold">
                      No Orders Yet?
                    </div>
                    <div className="text-xs">
                      You haven&apos;t placed any orders yet. Start
                      exploring our menu and satisfy your cravings!
                    </div>
                  </div>
                </div>
              ) : (
                <ScrollArea className="flex-1 rounded-2xl bg-[#2f2f2f] p-3 text-xs">
                  <div className="space-y-3">
                    {orderHistory.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-2xl bg-[#3c3c3c] p-3"
                      >
                        <div className="mb-1 flex items-center justify-between">
                          <span className="font-semibold">
                            ${order.total.toFixed(2)}{" "}
                            <span className="text-[10px] text-neutral-400">
                              #{order.id.slice(-6)}
                            </span>
                          </span>
                          <span
                            className={`rounded-full px-3 py-[2px] text-[10px] ${STATUS_CLASSES[order.status]}`}
                          >
                            {STATUS_LABELS[order.status]}
                          </span>
                        </div>
                        <div className="mb-1 text-[10px] text-neutral-400">
                          {new Date(order.date).toLocaleString()}
                        </div>
                        <div className="text-[10px] text-neutral-400">
                          {order.items.length} item
                          {order.items.length > 1 ? "s" : ""} •{" "}
                          {order.address}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>
          </Tabs>
        </SheetContent>
      </Sheet>

      {/* LOGIN REQUIRED DIALOG */}
      <Dialog open={loginDialogOpen} onOpenChange={setLoginDialogOpen}>
        <DialogContent className="max-w-sm rounded-3xl border-0 p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              You need to log in first
            </DialogTitle>
          </DialogHeader>
          <div className="mt-3 flex gap-3">
            <Button
              asChild
              className="flex-1 rounded-full bg-black text-sm font-semibold"
            >
              <Link href="/login">Log in</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="flex-1 rounded-full border border-neutral-300 text-sm font-semibold"
            >
              <Link href="/signup">Sign up</Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* SUCCESS DIALOG */}
      <Dialog open={successDialogOpen} onOpenChange={setSuccessDialogOpen}>
        <DialogContent className="max-w-sm rounded-3xl border-0 p-6 text-center">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Your order has been successfully placed!
            </DialogTitle>
          </DialogHeader>
          <div className="mt-5 flex justify-center">
            {/* You can add an illustration here later */}
          </div>
          <Button
            onClick={() => {
              setSuccessDialogOpen(false);
              setOpen(false);
            }}
            className="mt-6 w-full rounded-full bg-black text-sm font-semibold"
          >
            Back to home
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
