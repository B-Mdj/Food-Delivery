import Image from "next/image";
import { SiteNavbar } from "@/components/site/navbar";
import { MenuSection } from "@/components/menu/menu-section";
import { API_URL, resolveImageUrl } from "@/lib/api";
import type { ApiCategory, ApiFood } from "@/lib/types";

async function getMenuData(): Promise<{ foods: ApiFood[]; categories: ApiCategory[] }> {
  try {
    const [foodsRes, categoriesRes] = await Promise.all([
      fetch(`${API_URL}/foods`, { cache: "no-store" }),
      fetch(`${API_URL}/categories`, { cache: "no-store" }),
    ]);

    if (!foodsRes.ok || !categoriesRes.ok) {
      return { foods: [], categories: [] };
    }

    const foods: ApiFood[] = await foodsRes.json();
    const categories: ApiCategory[] = await categoriesRes.json();
    return { foods, categories };
  } catch {
    return { foods: [], categories: [] };
  }
}

export default async function HomePage() {
  const { foods, categories } = await getMenuData();

  const sections = categories
    .map((category) => ({
      key: category.key,
      label: category.label,
      dishes: foods.filter((food) => food.category === category.key),
    }))
    .filter((section) => section.dishes.length > 0);

  return (
    <main className="bg-[#262626] text-white min-h-screen p-0 m-0">
      <SiteNavbar />

      {/* HERO */}
      <div className="relative w-full h-[calc(100vh-68px)]">
        <Image
          src="/images/hero.png"
          alt="Hero"
          fill
          priority
          className="object-cover"
        />
      </div>

      {/* MENU AREA */}
      <section className="bg-[#3a3a3a] py-10">
        <div className="mx-auto max-w-6xl px-8">
          {sections.length === 0 ? (
            <div className="rounded-2xl bg-[#2f2f2f] p-10 text-center text-sm text-neutral-400">
              No dishes yet. Once the backend is seeded (or an admin adds dishes),
              they&apos;ll show up here.
            </div>
          ) : (
            sections.map((section) => (
              <MenuSection
                key={section.key}
                title={section.label}
                dishes={section.dishes.map((food) => ({
                  id: food.id,
                  name: food.name,
                  price: food.price,
                  description: food.description,
                  image: resolveImageUrl(food.image),
                }))}
              />
            ))
          )}
        </div>
      </section>
    </main>
  );
}
