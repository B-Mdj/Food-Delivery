import "./globals.css";
import { ReactNode } from "react";
import { Inter } from "next/font/google";

const inter = Inter({
subsets: ["latin"],
variable: "--font-inter",
});

export default function RootLayout({ children }: { children: ReactNode }) {
return (
<html lang="en" className={inter.variable}>
<body className="font-inter min-h-screen bg-neutral-900 text-white">
{children}
</body>
</html>
);
}