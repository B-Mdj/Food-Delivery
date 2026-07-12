"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, ShoppingCart, User } from "lucide-react";
import { toast } from "sonner";
import { CartSheet } from "@/components/cart/cart-sheet";
import { useCart } from "@/components/cart/cart-context";
import { useAuth } from "@/lib/auth-context";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAVBAR_HEIGHT = 68;

export function SiteNavbar() {
  const router = useRouter();
  const { user, logout, isLoading } = useAuth();
  const { deliveryAddress, setDeliveryAddress } = useCart();
  const isLoggedIn = !!user;

  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [addressInput, setAddressInput] = useState("");

  function handleSignOut() {
    logout();
    router.push("/");
  }

  function openAddressDialog() {
    setAddressInput(deliveryAddress);
    setAddressDialogOpen(true);
  }

  function handleSaveAddress() {
    const trimmed = addressInput.trim();
    if (!trimmed) {
      toast.error("Please write your delivery address");
      return;
    }
    setDeliveryAddress(trimmed);
    setAddressDialogOpen(false);
    toast.success("Delivery address saved");
  }

  return (
    <header
      className="w-full bg-primary text-white"
      style={{ height: NAVBAR_HEIGHT }}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-10">
        <Link href="/" className="flex items-center gap-3">
          <div className="leading-tight text-sm">
            <div className="font-semibold">
              <span>Nom</span>
              <span className="text-[#ff4b3a]">Nom</span>
            </div>
            <div className="text-[11px] text-neutral-300">Swift delivery</div>
          </div>
        </Link>

        {/* Right side */}
        {isLoading ? null : !isLoggedIn ? (
          <div className="ml-auto flex items-center gap-3 text-xs">

            <Link
              href="/signup"
              className="rounded-full bg-white px-5 py-2 font-semibold text-black shadow-sm"
            >
              Sign up
            </Link>

            <Link
              href="/login"
              className="rounded-full bg-[#ff4b3a] px-5 py-2 font-semibold text-white shadow-sm"
            >
              Log in
            </Link>
          </div>
        ) : (
          <div className="ml-auto flex items-center gap-4">
            {/* Delivery address pill */}
            <button
              type="button"
              onClick={openAddressDialog}
              className="flex max-w-[260px] items-center gap-2 rounded-full bg-white px-4 py-2 text-xs shadow-sm"
            >
              <MapPin className="h-3 w-3 shrink-0 text-[#ff4b3a]" />
              <span className="shrink-0 font-semibold text-[#ff4b3a]">
                Delivery address:
              </span>
              <span className="truncate text-neutral-600">
                {deliveryAddress || "Add location"}
              </span>
            </button>

            {/* Cart */}
            <CartSheet>
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black shadow-sm"
              >
                <ShoppingCart className="h-4 w-4" />
              </button>
            </CartSheet>

            {/* User dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff4b3a] text-white shadow-sm"
                >
                  <User className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent className="mr-2 rounded-2xl border-0 bg-white px-4 py-3 text-xs shadow-lg">
                <div className="mb-2 font-semibold text-black">
                  {user.email}
                </div>
                {user.role === "admin" && (
                  <DropdownMenuItem asChild>
                    <Link
                      href="/admin"
                      className="mb-2 block cursor-pointer rounded-full bg-[#f3f3f3] px-4 py-2 text-center font-medium text-black hover:bg-[#e5e5e5]"
                    >
                      Admin panel
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="cursor-pointer rounded-full bg-[#f3f3f3] px-4 py-2 text-center font-medium text-black hover:bg-[#e5e5e5]"
                >
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      {/* DELIVERY ADDRESS DIALOG */}
      <Dialog open={addressDialogOpen} onOpenChange={setAddressDialogOpen}>
        <DialogContent className="max-w-sm rounded-3xl border-0 p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Please write your delivery address!
            </DialogTitle>
          </DialogHeader>

          <Input
            autoFocus
            placeholder="Enter your delivery address"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveAddress();
            }}
            className="mt-3 h-11 text-sm"
          />

          <div className="mt-5 flex gap-3">
            <DialogClose asChild>
              <Button
                variant="outline"
                className="flex-1 rounded-full border border-neutral-300 text-sm font-semibold"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              onClick={handleSaveAddress}
              className="flex-1 rounded-full bg-black text-sm font-semibold"
            >
              Deliver Here
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}
