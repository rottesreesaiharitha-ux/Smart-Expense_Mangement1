import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/auth-layout";
import { useWallet } from "@/lib/wallet";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Open a Free Account — ApexWallet" },
      {
        name: "description",
        content: "Create your ApexWallet Eco-Green account and start tracking expenses in seconds.",
      },
      { property: "og:title", content: "Open a Free Account — ApexWallet" },
      {
        property: "og:description",
        content: "Create your ApexWallet Eco-Green account and start tracking expenses in seconds.",
      },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const { login } = useWallet();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    confirm: "",
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.email || !form.username || !form.password) {
      toast.error("Please fill every field");
      return;
    }
    if (form.password !== form.confirm) {
      toast.error("Passwords don't match");
      return;
    }
    login({ name: form.name, email: form.email, username: form.username });
    toast.success("Account created — welcome to the Eco-Green tier");
    navigate({ to: "/dashboard" });
  }

  return (
    <AuthLayout title="Open Free Account" subtitle="No paperwork. No minimum balance.">
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" placeholder="Aarav Mehta" value={form.name} onChange={set("name")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input id="email" type="email" placeholder="you@email.com" value={form.email} onChange={set("email")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input id="username" placeholder="aarav" value={form.username} onChange={set("username")} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={form.password} onChange={set("password")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm">Confirm password</Label>
            <Input id="confirm" type="password" value={form.confirm} onChange={set("confirm")} />
          </div>
        </div>
        <Button type="submit" size="lg" className="w-full">
          Create account
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Already a member?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Secure login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
