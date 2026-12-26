import { UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#faf8f3] px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#173d32] text-[#c6a46c]">
        <UtensilsCrossed className="h-8 w-8" />
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#c6a46c]">
        Error 404
      </p>
      <h1 className="mt-2 font-display text-5xl text-[#102b24]">Page Not Found</h1>
      <p className="mt-3 max-w-md text-sm text-[#777d77]">
        The page you are looking for may have been moved, removed, or does not exist.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/">
          <Button size="lg">Back to Home</Button>
        </Link>
        <Link href="/packages">
          <Button size="lg" variant="secondary">
            Explore Packages
          </Button>
        </Link>
      </div>
    </div>
  );
}
