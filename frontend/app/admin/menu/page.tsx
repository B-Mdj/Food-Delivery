"use client";

import { useEffect, useMemo, useState, ChangeEvent, FormEvent } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/lib/auth-context";
import { apiFetch, uploadFoodImage, resolveImageUrl, ApiError } from "@/lib/api";
import type { ApiCategory, ApiFood } from "@/lib/types";

export default function AdminMenuPage() {
  const { token } = useAuth();

  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [dishes, setDishes] = useState<ApiFood[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  const [addDishOpen, setAddDishOpen] = useState(false);
  const [addCategoryOpen, setAddCategoryOpen] = useState(false);
  const [editDishOpen, setEditDishOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formCategory, setFormCategory] = useState("");
  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formIngredients, setFormIngredients] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [newCategoryName, setNewCategoryName] = useState("");

  const [editingDish, setEditingDish] = useState<ApiFood | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editIngredients, setEditIngredients] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const [cats, foods] = await Promise.all([
        apiFetch<ApiCategory[]>("/categories"),
        apiFetch<ApiFood[]>("/foods"),
      ]);
      setCategories(cats);
      setDishes(foods);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not load menu data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredDishes = useMemo(() => {
    if (activeCategory === "all") return dishes;
    return dishes.filter((d) => d.category === activeCategory);
  }, [activeCategory, dishes]);

  const activeCategoryLabel =
    activeCategory === "all"
      ? "All dishes"
      : categories.find((c) => c.key === activeCategory)?.label || "All dishes";

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handleEditFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditImageFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setEditImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function resetDishForm() {
    setFormName("");
    setFormPrice("");
    setFormIngredients("");
    setImageFile(null);
    setImagePreview(null);
  }

  async function handleDishSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;

    const priceNum = Number(formPrice.replace(",", "."));
    if (!formName.trim() || Number.isNaN(priceNum) || !formCategory) {
      toast.error("Invalid form");
      return;
    }

    setSaving(true);
    try {
      let image = "";
      if (imageFile) {
        const uploaded = await uploadFoodImage(imageFile, token);
        image = uploaded.url;
      }

      const created = await apiFetch<ApiFood>("/foods", {
        method: "POST",
        token,
        body: {
          name: formName.trim(),
          price: priceNum,
          description: formIngredients.trim(),
          category: formCategory,
          image,
        },
      });

      setDishes((prev) => [created, ...prev]);
      toast.success("Dish added!", { description: created.name });

      resetDishForm();
      setAddDishOpen(false);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not add dish");
    } finally {
      setSaving(false);
    }
  }

  async function handleCategorySubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;

    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      toast.error("Category name required");
      return;
    }

    setSaving(true);
    try {
      const category = await apiFetch<ApiCategory>("/categories", {
        method: "POST",
        token,
        body: { label: trimmed },
      });

      setCategories((prev) => [...prev, category]);
      setActiveCategory(category.key);
      setFormCategory(category.key);
      setNewCategoryName("");
      setAddCategoryOpen(false);

      toast.success("Category added!", { description: trimmed });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not add category");
    } finally {
      setSaving(false);
    }
  }

  function openEditDish(dish: ApiFood) {
    setEditingDish(dish);
    setEditName(dish.name);
    setEditPrice(dish.price.toFixed(2));
    setEditIngredients(dish.description);
    setEditCategory(dish.category);
    setEditImageFile(null);
    setEditImagePreview(dish.image ? resolveImageUrl(dish.image) : null);
    setEditDishOpen(true);
  }

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editingDish || !token) return;

    const priceNum = Number(editPrice.replace(",", "."));
    if (!editName.trim() || Number.isNaN(priceNum)) {
      toast.error("Invalid input");
      return;
    }

    setSaving(true);
    try {
      let image: string | undefined;
      if (editImageFile) {
        const uploaded = await uploadFoodImage(editImageFile, token);
        image = uploaded.url;
      }

      const updated = await apiFetch<ApiFood>(`/foods/${editingDish.id}`, {
        method: "PATCH",
        token,
        body: {
          name: editName.trim(),
          price: priceNum,
          description: editIngredients.trim(),
          category: editCategory,
          ...(image ? { image } : {}),
        },
      });

      setDishes((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      toast.success("Dish updated!", { description: updated.name });
      setEditDishOpen(false);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update dish");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteDish() {
    if (!editingDish || !token) return;

    setSaving(true);
    try {
      await apiFetch(`/foods/${editingDish.id}`, { method: "DELETE", token });
      setDishes((prev) => prev.filter((d) => d.id !== editingDish.id));
      toast.error("Dish deleted", { description: editingDish.name });
      setEditDishOpen(false);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete dish");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-[#f4f4f4] text-sm text-neutral-900">
      {/* sidebar */}
      <aside className="flex w-60 flex-col border-r border-neutral-200 bg-white">
        <div className="flex items-center gap-2 px-6 py-5">
          <div className="h-9 w-9 flex items-center justify-center rounded-full bg-[#ff5b2e] text-white text-lg">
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
            variant="default"
            className="flex w-full justify-start rounded-full bg-black text-xs text-white"
          >
            Food menu
          </Button>
          <Button
            asChild
            variant="ghost"
            className="flex w-full justify-start rounded-full text-xs text-neutral-700"
          >
            <a href="/admin/orders">Orders</a>
          </Button>
          <Button
            variant="ghost"
            className="flex w-full justify-start rounded-full text-xs text-neutral-700"
          >
            Settings
          </Button>
        </nav>
      </aside>

      {/* header */}
      <main className="flex-1">
        <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-8 py-4">
          <div className="text-sm font-semibold">Food menu</div>
        </header>

        <section className="px-8 py-6">
          {/* categories */}
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`rounded-full border px-3 py-1 text-xs ${
                activeCategory === "all"
                  ? "bg-black text-white border-black"
                  : "bg-white text-neutral-700 border-neutral-300"
              }`}
            >
              All dishes
            </button>

            {categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`rounded-full border px-3 py-1 text-xs ${
                  activeCategory === cat.key
                    ? "bg-black text-white border-black"
                    : "bg-white text-neutral-700 border-neutral-300"
                }`}
              >
                {cat.label}
              </button>
            ))}

            <button
              onClick={() => setAddCategoryOpen(true)}
              className="flex items-center gap-1 rounded-full border border-dashed border-neutral-400 px-3 py-1 text-xs"
            >
              <Plus className="h-3 w-3" />
              Add category
            </button>
          </div>

          {/* header */}
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-semibold">
              {activeCategoryLabel}{" "}
              <span className="text-neutral-500">
                ({filteredDishes.length})
              </span>
            </div>

            <Button
              variant="outline"
              disabled={categories.length === 0}
              onClick={() => {
                setFormCategory(
                  activeCategory === "all" ? categories[0]?.key ?? "" : activeCategory
                );
                setAddDishOpen(true);
              }}
              className="rounded-full border-neutral-300 bg-white text-xs"
            >
              <Plus className="h-3 w-3 mr-1" />
              Add new dish
            </Button>
          </div>

          {loading ? (
            <div className="rounded-3xl border border-dashed border-neutral-300 p-10 text-center text-xs text-neutral-500">
              Loading menu…
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {/* add dish card */}
              <button
                disabled={categories.length === 0}
                onClick={() => {
                  setFormCategory(
                    activeCategory === "all" ? categories[0]?.key ?? "" : activeCategory
                  );
                  setAddDishOpen(true);
                }}
                className="min-h-[200px] flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-neutral-300 disabled:opacity-50"
              >
                <div className="h-9 w-9 flex items-center justify-center rounded-full bg-neutral-100 text-neutral-500 mb-2">
                  <Plus className="h-4 w-4" />
                </div>
                <div className="text-xs">Add new dish</div>
              </button>

              {filteredDishes.map((dish) => (
                <button
                  key={dish.id}
                  onClick={() => openEditDish(dish)}
                  className="text-left"
                >
                  <Card className="rounded-3xl border border-neutral-200 hover:border-black">
                    <div className="relative h-32 w-full rounded-t-3xl overflow-hidden bg-neutral-100">
                      {dish.image && (
                        <Image
                          src={resolveImageUrl(dish.image)}
                          alt={dish.name}
                          fill
                          className="object-cover"
                        />
                      )}
                    </div>

                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-start justify-between">
                        <h3 className="text-sm font-semibold text-[#e8491a]">
                          {dish.name}
                        </h3>
                        <span className="text-xs font-semibold">
                          ${dish.price.toFixed(2)}
                        </span>
                      </div>

                      <p className="text-[11px] text-neutral-600">
                        {dish.description}
                      </p>
                    </CardContent>
                  </Card>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* add dish */}
      <Dialog open={addDishOpen} onOpenChange={setAddDishOpen}>
        <DialogContent className="max-w-md rounded-3xl bg-white px-8 py-7">
          <DialogHeader>
            <DialogTitle>
              Add new dish to {activeCategoryLabel}
            </DialogTitle>
            <DialogClose asChild>
              <button className="absolute right-4 top-4 h-7 w-7 flex items-center justify-center rounded-full bg-neutral-100">
                ×
              </button>
            </DialogClose>
          </DialogHeader>

          <form onSubmit={handleDishSubmit} className="mt-4 space-y-4">
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-xs">Food name</label>
                <Input
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="w-28">
                <label className="text-xs">Price</label>
                <Input
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs">Category</label>
              <Select value={formCategory} onValueChange={setFormCategory}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="text-xs">
                  {categories.map((c) => (
                    <SelectItem key={c.key} value={c.key}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs">Ingredients</label>
              <Textarea
                rows={3}
                value={formIngredients}
                onChange={(e) => setFormIngredients(e.target.value)}
                className="text-xs"
              />
            </div>

            <div>
              <label className="text-xs">Food image</label>

              <label className="flex flex-col items-center justify-center px-4 py-6 border border-dashed border-neutral-300 rounded-2xl bg-neutral-50 cursor-pointer">
                {imagePreview ? (
                  <div className="relative h-32 w-full rounded-xl overflow-hidden">
                    <Image
                      src={imagePreview}
                      alt="preview"
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <>
                    <div className="h-8 w-8 flex items-center justify-center rounded-full bg-white text-neutral-400 mb-2">
                      <Plus className="h-4 w-4" />
                    </div>
                    <span className="text-[11px] text-neutral-500">
                      Choose JPG or PNG
                    </span>
                  </>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex justify-end gap-3">
              <DialogClose asChild>
                <Button
                  variant="outline"
                  className="rounded-full border-neutral-300 px-5 text-xs"
                >
                  Cancel
                </Button>
              </DialogClose>

              <Button disabled={saving} className="rounded-full bg-black px-5 text-xs text-white">
                {saving ? "Adding…" : "Add dish"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* add category */}
      <Dialog open={addCategoryOpen} onOpenChange={setAddCategoryOpen}>
        <DialogContent className="max-w-sm rounded-3xl bg-white px-8 py-6">
          <DialogHeader>
            <DialogTitle>Add new category</DialogTitle>
            <DialogClose asChild>
              <button className="absolute right-4 top-4 h-7 w-7 flex items-center justify-center rounded-full bg-neutral-100">
                ×
              </button>
            </DialogClose>
          </DialogHeader>

          <form onSubmit={handleCategorySubmit} className="space-y-4 mt-4">
            <div>
              <label className="text-xs">Category name</label>
              <Input
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div className="flex justify-end gap-3">
              <DialogClose asChild>
                <Button
                  variant="outline"
                  className="rounded-full border-neutral-300 px-5 text-xs"
                >
                  Cancel
                </Button>
              </DialogClose>

              <Button disabled={saving} className="rounded-full bg-black px-5 text-xs text-white">
                {saving ? "Adding…" : "Add category"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* edit dish */}
      <Dialog open={editDishOpen} onOpenChange={setEditDishOpen}>
        <DialogContent className="max-w-md rounded-3xl bg-white px-8 py-7">
          <DialogHeader>
            <DialogTitle>Dish info</DialogTitle>
            <DialogClose asChild>
              <button className="absolute right-4 top-4 h-7 w-7 flex items-center justify-center rounded-full bg-neutral-100">
                ×
              </button>
            </DialogClose>
          </DialogHeader>

          {editingDish && (
            <form onSubmit={handleEditSubmit} className="space-y-4 mt-4">
              <div>
                <label className="text-xs">Dish name</label>
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="text-xs">Dish category</label>
                <Select
                  value={editCategory}
                  onValueChange={(v) => setEditCategory(v)}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="text-xs">
                    {categories.map((c) => (
                      <SelectItem key={c.key} value={c.key}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs">Ingredients</label>
                <Textarea
                  rows={3}
                  value={editIngredients}
                  onChange={(e) => setEditIngredients(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs">Price</label>
                <Input
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="text-xs">Food image</label>
                <label className="flex flex-col items-center justify-center px-4 py-6 border border-dashed border-neutral-300 rounded-2xl bg-neutral-50 cursor-pointer">
                  {editImagePreview ? (
                    <div className="relative h-32 w-full rounded-xl overflow-hidden">
                      <Image
                        src={editImagePreview}
                        alt="preview"
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <>
                      <div className="h-8 w-8 flex items-center justify-center rounded-full bg-white text-neutral-400 mb-2">
                        <Plus className="h-4 w-4" />
                      </div>
                      <span className="text-[11px] text-neutral-500">
                        Choose JPG or PNG
                      </span>
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between mt-5">
                <button
                  type="button"
                  onClick={handleDeleteDish}
                  disabled={saving}
                  className="flex items-center gap-1 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[11px] text-red-600"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete dish
                </button>

                <div className="flex gap-3">
                  <DialogClose asChild>
                    <Button
                      variant="outline"
                      className="rounded-full border-neutral-300 px-5 text-xs"
                    >
                      Cancel
                    </Button>
                  </DialogClose>

                  <Button disabled={saving} className="rounded-full bg-black px-5 text-xs text-white">
                    {saving ? "Saving…" : "Save changes"}
                  </Button>
                </div>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
