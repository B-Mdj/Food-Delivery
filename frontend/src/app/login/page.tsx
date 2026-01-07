"use client";
import { api } from "@/lib/api";
import { useState } from "react";
import { useAuth } from "@/lib/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
// const login = useAuth((s) => s.login);
const [email, setEmail] = useState("");
const [pass, setPass] = useState("");
const [err, setErr] = useState("");

const handleSubmit = async () => {
try {
const data = await api<{ token: string }>("/auth/login", {
method: "POST",
body: JSON.stringify({ email, password: pass }),
});

login(data.token);
window.location.href = "/menu";
} catch (e: any) {
setErr("Invalid credentials");
}
};

return (
<main className="flex flex-col items-center p-8 space-y-4">
<h1 className="text-xl font-bold">Log in</h1>

<Input
placeholder="email"
value={email}
onChange={(e) => setEmail(e.target.value)}
/>

<Input
type="password"
placeholder="password"
value={pass}
onChange={(e) => setPass(e.target.value)}
/>

{err && <p className="text-red-500">{err}</p>}

{/* <Button onClick={handleSubmit}>Login</Button> */}
</main>
);
}