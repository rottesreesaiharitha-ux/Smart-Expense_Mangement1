import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AuthLayout } from "@/components/auth-layout";
import { useWallet } from "@/lib/wallet";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Secure Login — ApexWallet" },
      { name: "description", content: "Sign in to your ApexWallet eco-banking dashboard." },
      { property: "og:title", content: "Secure Login — ApexWallet" },
      { property: "og:description", content: "Sign in to your ApexWallet eco-banking dashboard." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { login } = useWallet();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("aarav@apexwallet.app");
  const [password, setPassword] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!identifier || !password) {
      toast.error("Enter your credentials to continue");
      return;
    }
    login({
      name: "Aarav Mehta",
      email: identifier.includes("@") ? identifier : `${identifier}@apexwallet.app`,
      username: identifier.split("@")[0] ?? "aarav",
    });
    toast.success("Welcome back to ApexWallet");
    navigate({ to: "/dashboard" });
  }

  return (
    <AuthLayout title="Secure Login" subtitle="Your session stays on this device.">
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="identifier">Username or email</Label>
          <Input id="identifier" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-muted-foreground">
            <Checkbox defaultChecked /> Remember me
          </label>
          <button type="button" className="font-medium text-primary hover:underline">
            Forgot password?
          </button>
        </div>
        <Button type="submit" className="w-full" size="lg">
          Sign in
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          New to ApexWallet?{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
