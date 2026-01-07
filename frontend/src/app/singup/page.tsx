"use client";
// import { api } from "@/lib/api";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SignupPage() {
const [email, setEmail] = useState("");
const [pass, setPass] = useState("");
const [err, setErr] = useState("");

// const handleSubmit = async () => {
// try {
// await api("/auth/signup", {
// method: "POST",
// body: JSON.stringify({ email, password: pass }),
// });

// window.location.href = "/login";
// } catch {
// setErr("Sign up failed");
// }
// };

return (
<main className="flex flex-col items-center p-8 space-y-4">
<h1 className="text-xl font-bold">Create account</h1>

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

{/* <Button onClick={handleSubmit}>Sign up</Button> */}
</main>
);
}