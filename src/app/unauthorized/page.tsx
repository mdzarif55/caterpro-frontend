import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-[#d94b4b] border border-rose-200">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <h1 className="mt-6 font-display text-4xl text-[#102b24]">Access Denied</h1>
      <p className="mt-2 max-w-md text-sm text-[#777d77]">
        You do not have permission to view this area. Please sign in with an authorized
        account or return to the homepage.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/">
          <Button>Return Home</Button>
        </Link>
        <Link href="/login">
          <Button variant="secondary">Sign In</Button>
        </Link>
      </div>
    </div>
  );
}
