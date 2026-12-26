"use client";

import { ArrowRight, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { signIn, signUp } from "@/lib/auth-client";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    try {
      // Note: role is ALWAYS assigned as "customer" server-side by BetterAuth
      const res = await signUp.email({
        name,
        email,
        password,
        phone,
      } as Parameters<typeof signUp.email>[0]);
      if (res.error) {
        toast.error(res.error.message || "Could not create account");
        return;
      }
      toast.success("Account created! Welcome to CaterPro.");
      window.location.href = "/dashboard/customer";
    } catch {
      toast.error("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    try {
      await signIn.social({
        provider: "google",
        callbackURL: "/dashboard/customer",
      });
    } catch {
      toast.error("Google sign-up is not configured or unavailable.");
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

          <h1 className="mt-8 font-display text-3xl text-[#102b24]">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-[#777d77]">
            Discover verified catering partners and book events with zero advance deposits.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Nadia Rahman"
              />
            </div>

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
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 17XX-XXXXXX"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}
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
            Sign up with Google
          </Button>

          <p className="mt-8 text-center text-sm text-[#777d77]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#173d32] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Editorial Visual Side */}
      <div className="relative hidden lg:col-span-6 lg:block bg-[#102b24]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1400&q=85"
          alt="Luxury banquet catering table"
          className="h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#102b24]/90 via-[#102b24]/25 to-transparent" />
        <div className="absolute inset-x-10 bottom-12 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c6a46c]">
            Customer Account
          </p>
          <p className="mt-3 font-display text-3xl leading-snug">
            Browse curated menus, track event progress, and pay securely after completion.
          </p>
        </div>
      </div>
    </div>
  );
}
