import Link from "next/link";

export default function Home() {
return (
<main className="flex flex-col items-center justify-center h-screen space-y-6">
<h1 className="text-3xl font-bold">NomNom</h1>

<div className="flex space-x-4">
<Link href="/login">Login</Link>
<Link href="/signup">Sign Up</Link>
<Link href="/menu">Browse Menu</Link>
</div>
</main>
);
}