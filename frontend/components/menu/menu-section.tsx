"use client";

import { MenuCard, type MenuDish } from "./menu-card";

interface MenuSectionProps {
  title: string;
  dishes: MenuDish[];
  onAddToCart?: (dish: MenuDish, quantity?: number) => void;
}

export function MenuSection({ title, dishes, onAddToCart }: MenuSectionProps) {
  return (
    <div className="mb-10">
      <h2 className="mb-4 text-lg font-semibold text-white">{title}</h2>
      <div className="grid gap-6 md:grid-cols-3">
        {dishes.map((dish) => (
          <MenuCard
            key={dish.id}
            dish={dish}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </div>
  );
}
