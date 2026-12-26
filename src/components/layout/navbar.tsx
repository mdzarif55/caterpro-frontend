"use client";

import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User as UserIcon,
  UtensilsCrossed,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth-client";
import { cn, getDashboardPathByRole } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const user = session?.user as
    | { name?: string; email?: string; image?: string; role?: string }
    | undefined;
  const dashboardPath = getDashboardPathByRole(user?.role);

  const handleLogout = async () => {
    try {
      await signOut();
      setDropdownOpen(false);
      setMobileOpen(false);
      toast.success("Signed out successfully");
      window.location.href = "/";
    } catch {
      toast.error("Could not sign out. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#eae8e1]/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#173d32] text-[#c6a46c] transition-transform duration-200 group-hover:scale-105">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <span className="font-display text-2xl tracking-tight text-[#173d32]">
            Cater<span className="text-[#c6a46c]">Pro</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative text-sm font-medium transition-colors py-1",
                  active
                    ? "text-[#173d32]"
                    : "text-[#777d77] hover:text-[#173d32]"
                )}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[22px] h-[2px] bg-[#c6a46c]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isPending ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-[#faf8f3]" />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2.5 rounded-full border border-[#eae8e1] bg-[#faf8f3] py-1.5 pl-1.5 pr-3 text-sm font-medium text-[#252a27] transition-colors hover:border-[#c6a46c]"
                aria-expanded={dropdownOpen}
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#173d32] text-xs font-semibold text-white overflow-hidden">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt={user.name || "User"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (user.name || "U").slice(0, 1).toUpperCase()
                  )}
                </div>
                <span className="max-w-[120px] truncate">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-[#777d77]" />
              </button>

              {dropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setDropdownOpen(false)}
                  />
                  <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-[#eae8e1] bg-white p-1.5 shadow-lg">
                    <div className="border-b border-[#eae8e1] px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-[#252a27]">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-[#777d77]">{user.email}</p>
                      <span className="mt-1.5 inline-block rounded-full bg-[#173d32]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#173d32]">
                        {user.role || "customer"}
                      </span>
                    </div>
                    <Link
                      href={dashboardPath}
                      onClick={() => setDropdownOpen(false)}
                      className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#252a27] hover:bg-[#faf8f3]"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#173d32]" />
                      Dashboard
                    </Link>
                    <Link
                      href={`${dashboardPath}/profile`}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#252a27] hover:bg-[#faf8f3]"
                    >
                      <UserIcon className="h-4 w-4 text-[#173d32]" />
                      Profile Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-lg border-t border-[#eae8e1] px-3 py-2 pt-2.5 text-sm text-[#d94b4b] hover:bg-rose-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Register</Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#eae8e1] text-[#252a27] md:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-[#eae8e1] bg-white px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium",
                    active
                      ? "bg-[#faf8f3] text-[#173d32]"
                      : "text-[#777d77] hover:bg-[#faf8f3]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-[#eae8e1] pt-4 flex flex-col gap-2">
            {user ? (
              <>
                <Link href={dashboardPath} onClick={() => setMobileOpen(false)}>
                  <Button className="w-full" variant="default">
                    <LayoutDashboard className="h-4 w-4" />
                    Go to Dashboard
                  </Button>
                </Link>
                <Button className="w-full" variant="outline" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full" variant="secondary">
                    Log in
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Create Account</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
