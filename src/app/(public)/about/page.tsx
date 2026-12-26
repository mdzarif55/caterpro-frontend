import { ArrowRight, Award, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="bg-[#faf8f3] border-b border-[#eae8e1] py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
            Our Story
          </p>
          <h1 className="mt-3 font-display text-4xl text-[#102b24] sm:text-5xl">
            Bringing Trust & Craft to Every Gathering
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#777d77]">
            CaterPro was built to eliminate the friction, hidden pricing, and uncertainty
            of hiring event caterers. We connect hosts directly with vetted catering
            professionals on one transparent platform.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="rounded-2xl border border-[#eae8e1] bg-[#faf8f3]/50 p-7">
            <ShieldCheck className="h-8 w-8 text-[#173d32]" />
            <h2 className="mt-5 font-display text-2xl text-[#102b24]">
              Pay After Service
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#777d77]">
              Our platform strictly enforces a Pay After Service Completion model. No
              advance deposits are charged — customers pay via SSLCommerz only after the
              event is marked Completed.
            </p>
          </div>
          <div className="rounded-2xl border border-[#eae8e1] bg-[#faf8f3]/50 p-7">
            <Award className="h-8 w-8 text-[#173d32]" />
            <h2 className="mt-5 font-display text-2xl text-[#102b24]">
              Fixed Transparent Menus
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#777d77]">
              Every catering package displays its exact per-person rate, minimum guest
              requirement, and complete dish lineup. Totals are always calculated on the
              server.
            </p>
          </div>
          <div className="rounded-2xl border border-[#eae8e1] bg-[#faf8f3]/50 p-7">
            <Users className="h-8 w-8 text-[#173d32]" />
            <h2 className="mt-5 font-display text-2xl text-[#102b24]">
              Authorized Partners
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#777d77]">
              Catering managers are authorized by our administration team, ensuring
              reliable event execution and clear accountability from confirmation to
              service completion.
            </p>
          </div>
        </div>

        <div className="mt-16 text-center">
          <Link href="/packages">
            <Button size="lg">
              Explore Catering Services
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
