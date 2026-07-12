"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { apiFetch, ApiError } from "@/lib/api";
import type { ApiOrder, OrderStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = ["pending", "preparing", "delivered", "cancelled"];

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  preparing: "Preparing",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const statusColorClasses: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  preparing: "bg-blue-100 text-blue-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminOrdersPage() {
  const { token } = useAuth();

  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
  const [bulkStatus, setBulkStatus] = useState<OrderStatus>("delivered");

  useEffect(() => {
    if (!token) return;
    apiFetch<ApiOrder[]>("/orders", { token })
      .then(setOrders)
      .catch((err) => toast.error(err instanceof ApiError ? err.message : "Could not load orders"))
      .finally(() => setLoading(false));
  }, [token]);

  const allSelected =
    selectedIds.length > 0 && selectedIds.length === orders.length;

  function toggleRow(id: string, checked: boolean) {
    setSelectedIds((prev) =>
      checked ? [...prev, id] : prev.filter((x) => x !== id)
    );
  }

  function toggleAll(checked: boolean) {
    setSelectedIds(checked ? orders.map((o) => o.id) : []);
  }

  async function updateStatusForIds(ids: string[], status: OrderStatus) {
    if (!token) return;
    try {
      const updates = await Promise.all(
        ids.map((id) => apiFetch<ApiOrder>(`/orders/${id}/status`, { method: "PATCH", token, body: { status } }))
      );
      const updatedById = new Map(updates.map((o) => [o.id, o]));
      setOrders((prev) => prev.map((o) => updatedById.get(o.id) ?? o));
      return true;
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update status");
      return false;
    }
  }

  async function handleBulkChangeConfirm() {
    if (selectedIds.length === 0) return;

    const ok = await updateStatusForIds(selectedIds, bulkStatus);
    if (ok) {
      setBulkDialogOpen(false);
      toast.success("Delivery status updated", {
        description: `${selectedIds.length} order(s) updated to ${STATUS_LABELS[bulkStatus]}.`,
      });
      setSelectedIds([]);
    }
  }

  async function handleSingleStatusChange(id: string, status: OrderStatus) {
    const ok = await updateStatusForIds([id], status);
    if (ok) toast.success("Delivery status updated");
  }

  const rows = useMemo(
    () =>
      orders.map((order) => ({
        ...order,
        customer: order.user?.email ?? "—",
        food:
          order.items.map((i) => i.name).join(", ") || "—",
        date: new Date(order.createdAt).toLocaleDateString(),
        time: new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        itemCount: order.items.reduce((sum, i) => sum + i.quantity, 0),
      })),
    [orders]
  );

  return (
    <div className="flex min-h-screen bg-[#f4f4f4] text-sm text-neutral-900">
      {/* sidebar */}
      <aside className="flex w-60 flex-col border-r border-neutral-200 bg-white">
        <div className="flex items-center gap-2 px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff5b2e] text-white text-lg">
            🍽
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold">
              <span>Nom</span>
              <span className="text-[#ff5b2e]">Nom</span>
            </div>
            <div className="text-[11px] text-neutral-500">Admin</div>
          </div>
        </div>

        <nav className="mt-4 space-y-1 px-4">
          <Button
            asChild
            variant="ghost"
            className="flex w-full justify-start rounded-full text-xs text-neutral-700"
          >
            <a href="/admin/menu">Food menu</a>
          </Button>

          <Button
            variant="default"
            className="flex w-full justify-start rounded-full bg-black text-xs text-white"
          >
            Orders
          </Button>

          <Button
            variant="ghost"
            className="flex w-full justify-start rounded-full text-xs text-neutral-700"
          >
            Settings
          </Button>
        </nav>

        <div className="mt-auto px-6 py-4 text-[11px] text-neutral-400">
          Admin panel
        </div>
      </aside>

      {/* main content */}
      <main className="flex-1">
        <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-8 py-4">
          <div className="text-sm font-semibold">Orders</div>
        </header>

        <section className="px-8 py-6">
          <div className="mb-3 flex items-center justify-between text-[11px] text-neutral-600">
            <div>
              Showing <span className="font-semibold">{orders.length}</span>{" "}
              orders
            </div>

            <Button
              disabled={selectedIds.length === 0}
              onClick={() => setBulkDialogOpen(true)}
              className="rounded-full bg-black px-4 py-2 text-[11px] text-white disabled:bg-neutral-300"
            >
              Change delivery status
            </Button>
          </div>

          {/* table */}
          <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
            <div className="grid grid-cols-[32px,1.4fr,1.2fr,0.9fr,0.9fr,1.6fr,1fr,0.8fr] border-b border-neutral-200 bg-neutral-50 px-4 py-2 text-[11px] font-semibold text-neutral-600">
              <div>
                <Checkbox checked={allSelected} onCheckedChange={(v) => toggleAll(!!v)} />
              </div>
              <div>Customer</div>
              <div>Food</div>
              <div>Date</div>
              <div>Time</div>
              <div>Delivery address</div>
              <div>Delivery status</div>
              <div className="text-right">Total</div>
            </div>

            {loading ? (
              <div className="px-4 py-10 text-center text-[11px] text-neutral-500">Loading orders…</div>
            ) : rows.length === 0 ? (
              <div className="px-4 py-10 text-center text-[11px] text-neutral-500">No orders yet.</div>
            ) : (
              rows.map((order) => {
                const selected = selectedIds.includes(order.id);
                const statusClass = statusColorClasses[order.status];

                return (
                  <div
                    key={order.id}
                    className="grid grid-cols-[32px,1.4fr,1.2fr,0.9fr,0.9fr,1.6fr,1fr,0.8fr] items-center px-4 py-3 text-[11px] border-b last:border-b-0"
                  >
                    <div>
                      <Checkbox checked={selected} onCheckedChange={(v) => toggleRow(order.id, !!v)} />
                    </div>

                    <div className="truncate">{order.customer}</div>
                    <div className="truncate">{order.food}</div>
                    <div>{order.date}</div>
                    <div>{order.time}</div>
                    <div className="truncate">{order.address}</div>

                    <div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium ${statusClass}`}
                          >
                            {STATUS_LABELS[order.status]}
                            <ChevronDown className="h-3 w-3" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="text-[11px]">
                          {STATUSES.map((status) => (
                            <DropdownMenuItem
                              key={status}
                              onClick={() => handleSingleStatusChange(order.id, status)}
                            >
                              {STATUS_LABELS[status]}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="text-right font-semibold">
                      ${order.total.toFixed(2)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </main>

      {/* bulk dialog */}
      <Dialog open={bulkDialogOpen} onOpenChange={setBulkDialogOpen}>
        <DialogContent className="max-w-xs rounded-3xl border-0 bg-white px-6 py-6">
          <DialogHeader className="flex justify-between">
            <DialogTitle>Change delivery status</DialogTitle>
            <DialogClose asChild>
              <button className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100">
                ×
              </button>
            </DialogClose>
          </DialogHeader>

          <div className="mt-3">
            <p className="text-[11px] text-neutral-600 mb-3">
              Updating {selectedIds.length} order(s)
            </p>

            <div className="flex flex-wrap gap-2">
              {STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setBulkStatus(status)}
                  className={`px-3 py-1 text-[11px] rounded-full border ${
                    bulkStatus === status
                      ? "bg-black text-white border-black"
                      : "bg-white border-neutral-300 text-neutral-700"
                  }`}
                >
                  {STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-3 text-[11px]">
            <DialogClose asChild>
              <Button
                variant="outline"
                className="rounded-full border-neutral-300 bg-white px-4"
              >
                Cancel
              </Button>
            </DialogClose>

            <Button
              className="rounded-full bg-black px-4 text-white"
              onClick={handleBulkChangeConfirm}
            >
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
