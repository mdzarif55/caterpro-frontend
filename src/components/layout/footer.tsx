"use client";

import { ArrowRight, Mail, MapPin, Phone, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";

export function Footer() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await apiRequest("/newsletter", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      toast.success("Subscribed! Welcome to CaterPro.");
      setEmail("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Subscription failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#102b24] text-white/90">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#173d32] text-[#c6a46c] border border-white/10">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <span className="font-display text-2xl tracking-tight text-white">
                Cater<span className="text-[#c6a46c]">Pro</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-white/70">
              A curated marketplace connecting discerning hosts with verified catering
              professionals. Fixed transparent pricing and secure pay-after-service
              checkout.
            </p>
            <div className="space-y-2 pt-2 text-xs text-white/65">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#c6a46c]" />
                Gulshan Avenue, Dhaka 1212, Bangladesh
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#c6a46c]" />
                +880 1700-000000
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#c6a46c]" />
                concierge@caterpro.com
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#c6a46c]">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-white transition-colors">
                  Catering Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Concierge
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Become a Partner
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#c6a46c]">
              Categories
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link
                  href="/packages?category=wedding-catering"
                  className="hover:text-white transition-colors"
                >
                  Wedding Catering
                </Link>
              </li>
              <li>
                <Link
                  href="/packages?category=corporate-catering"
                  className="hover:text-white transition-colors"
                >
                  Corporate Catering
                </Link>
              </li>
              <li>
                <Link
                  href="/packages?category=birthday-catering"
                  className="hover:text-white transition-colors"
                >
                  Birthday Catering
                </Link>
              </li>
              <li>
                <Link
                  href="/packages?category=outdoor-catering"
                  className="hover:text-white transition-colors"
                >
                  Outdoor Catering
                </Link>
              </li>
              <li>
                <Link
                  href="/packages?category=family-gatherings"
                  className="hover:text-white transition-colors"
                >
                  Family Gatherings
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#c6a46c]">
              Seasonal Menus
            </h4>
            <p className="mt-4 text-sm text-white/70">
              Subscribe for new verified catering partners and curated event inspiration.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-10 w-full rounded-lg border border-white/15 bg-white/10 px-3 text-sm text-white placeholder:text-white/45 focus:border-[#c6a46c] focus:outline-none"
              />
              <Button
                type="submit"
                variant="gold"
                size="icon"
                disabled={submitting}
                aria-label="Subscribe"
              >
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/55 sm:flex-row">
          <p>© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
