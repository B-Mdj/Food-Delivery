import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { CartProvider } from "@/components/cart/cart-context";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "NomNom – Swift delivery",
  description: "Food delivery website",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#262626] text-white">
        <AuthProvider>
          <CartProvider>
            {children}
            <Toaster richColors closeButton position="top-center" />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

