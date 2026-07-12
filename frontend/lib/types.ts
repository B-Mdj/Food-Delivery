export type Role = "user" | "admin";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type ApiFood = {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  createdAt: string;
  updatedAt: string;
};

export type ApiCategory = {
  id: string;
  key: string;
  label: string;
};

export type OrderStatus = "pending" | "preparing" | "delivered" | "cancelled";

export type ApiOrderItem = {
  id: string;
  foodId: string | null;
  name: string;
  price: number;
  quantity: number;
};

export type ApiOrder = {
  id: string;
  userId: string;
  address: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  items: ApiOrderItem[];
  user?: { name: string; email: string };
};
