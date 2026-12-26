"use client";

import { ArrowRight, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { authClient, signIn } from "@/lib/auth-client";
import { getDashboardPathByRole } from "@/lib/utils";

function LoginForm() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signIn.email({ email, password });
      if (res.error) {
        toast.error(res.error.message || "Invalid email or password");
        return;
      }

      // Fetch fresh session to get the authoritative role from MongoDB
      const freshSession = await authClient.getSession();
      const userRole =
        (freshSession?.data?.user as { role?: string } | undefined)?.role ||
        (res.data?.user as { role?: string } | undefined)?.role ||
        "customer";

      toast.success("Welcome back to CaterPro!");
      const target =
        redirect && redirect.startsWith("/")
          ? redirect
          : getDashboardPathByRole(userRole);

      // Full navigation guarantees the session cookie & useSession() are synced immediately
      window.location.href = target;
    } catch {
      toast.error("Sign in failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    try {
      await signIn.social({
        provider: "google",
        callbackURL: redirect || "/dashboard/customer",
      });
    } catch {
      toast.error("Google sign-in is not configured or unavailable.");
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      {/* Form Side */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#173d32] text-[#c6a46c]">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <span className="font-display text-2xl text-[#173d32]">
              Cater<span className="text-[#c6a46c]">Pro</span>
            </span>
          </Link>

          <h1 className="mt-8 font-display text-3xl text-[#102b24]">Welcome back</h1>
          <p className="mt-2 text-sm text-[#777d77]">
            Sign in to manage your bookings, catering packages, or dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#eae8e1]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-[#777d77]">Or continue with</span>
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={handleGoogle}
          >
            Continue with Google
          </Button>

          <p className="mt-8 text-center text-sm text-[#777d77]">
            New to CaterPro?{" "}
            <Link href="/register" className="font-semibold text-[#173d32] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      {/* Editorial Visual Side */}
      <div className="relative hidden lg:col-span-6 lg:block bg-[#102b24]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=85"
          alt="Refined wedding catering setting"
          className="h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#102b24]/90 via-[#102b24]/25 to-transparent" />
        <div className="absolute inset-x-10 bottom-12 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c6a46c]">
            CaterPro Marketplace
          </p>
          <p className="mt-3 font-display text-3xl leading-snug">
            Exceptional culinary service, managed transparently from inquiry to completion.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <LoginForm />
    </Suspense>
  );
}
