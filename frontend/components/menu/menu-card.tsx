"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-context";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface MenuDish {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
}

interface MenuCardProps {
  dish: MenuDish;
  onAddToCart?: (dish: MenuDish, quantity?: number) => void;
}

export function MenuCard({ dish, onAddToCart }: MenuCardProps) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const [selected, setSelected] = useState(false);
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [loginRequiredOpen, setLoginRequiredOpen] = useState(false);

  const showToast = () => {
    toast.success("Food is being added to the cart!");
  };

  const addToCart = (qty: number) => {
    if (!user) {
      setOpen(false);
      setLoginRequiredOpen(true);
      return;
    }

    addItem({
      id: dish.id,
      name: dish.name,
      price: dish.price,
      description: dish.description,
      image: dish.image,
      quantity: qty,
    });

    onAddToCart?.(dish, qty);
    setSelected(true);
    showToast();
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    setQuantity(1);
    addToCart(1);
  };

  const handleDialogAdd = () => {
    addToCart(quantity);
    setOpen(false);
  };

  const dec = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setQuantity((q) => (q > 1 ? q - 1 : 1));
  };

  const inc = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setQuantity((q) => q + 1);
  };

  return (
    <>
    <Dialog open={open} onOpenChange={setOpen}>
      {/* CARD */}
      <div
        className="relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-[2px] hover:shadow-lg"
        onClick={() => setOpen(true)}
      >
        {/* IMAGE */}
        <div className="relative h-40 w-full">
          <Image
            src={dish.image}
            alt={dish.name}
            fill
            className="object-cover"
          />
          {selected && (
            <div className="absolute left-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/80 text-white shadow-md">
              <Check className="h-4 w-4" />
            </div>
          )}
        </div>

        {/* TEXT */}
        <div className="flex flex-1 flex-col px-4 pt-3 pb-14 text-[11px] leading-snug">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[#ff4b3a]">
              {dish.name}
            </span>
            <span className="text-[11px] font-semibold text-neutral-700">
              ${dish.price.toFixed(2)}
            </span>
          </div>
          <p className="line-clamp-2 text-[10px] text-neutral-500">
            {dish.description}
          </p>
        </div>

        {/* QUICK ADD BUTTON */}
        <button
          type="button"
          onClick={handleQuickAdd}
          className="absolute bottom-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#ff4b3a] bg-white text-[#ff4b3a] shadow-md"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* DIALOG */}
      <DialogContent className="max-w-3xl gap-0 border-0 p-0 sm:max-w-4xl">
        <div className="flex flex-col overflow-hidden rounded-3xl bg-white text-black sm:flex-row">
          {/* LEFT IMAGE */}
          <div className="relative w-full sm:w-1/2">
            <div className="relative h-[260px] w-full sm:h-full">
              <Image
                src={dish.image}
                alt={dish.name}
                fill
                className="object-cover"
              />
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="flex w-full flex-col px-8 py-6 sm:w-1/2">
            <DialogHeader className="mb-4 px-0">
              <DialogTitle className="text-2xl font-semibold text-[#ff4b3a]">
                {dish.name}
              </DialogTitle>
            </DialogHeader>

            <p className="mb-4 text-sm text-neutral-600">
              {dish.description}
            </p>

            <div className="mb-6 text-sm">
              <div className="text-neutral-500">Total price</div>
              <div className="text-xl font-semibold text-black">
                ${(dish.price * quantity).toFixed(2)}
              </div>
            </div>

            <div className="mb-6 flex items-center gap-4">
              <span className="text-sm text-neutral-600">Quantity</span>
              <div className="flex items-center rounded-full border border-neutral-300 px-3 py-1">
                <button
                  type="button"
                  onClick={dec}
                  className="flex h-7 w-7 items-center justify-center text-neutral-700"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="mx-3 w-6 text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={inc}
                  className="flex h-7 w-7 items-center justify-center text-neutral-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDialogAdd}
              className="mt-auto h-11 w-full rounded-full bg-black text-sm font-semibold text-white"
            >
              Add to cart
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    {/* LOGIN REQUIRED DIALOG */}
    <Dialog open={loginRequiredOpen} onOpenChange={setLoginRequiredOpen}>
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
    </>
  );
}
