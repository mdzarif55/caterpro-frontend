"use client";

import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#faf8f3] border-b border-[#eae8e1]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-[#c6a46c]/40 bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173d32]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#c6a46c]" />
              Premium Catering Experiences
            </p>

            <h1 className="mt-6 font-display text-4xl leading-[1.08] tracking-tight text-[#102b24] sm:text-5xl lg:text-[60px]">
              Exceptional Food.{" "}
              <span className="text-[#173d32]">Unforgettable Gatherings.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#777d77] sm:text-lg">
              Discover trusted catering professionals, explore thoughtfully curated
              menus, and make every celebration memorable with CaterPro.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/packages">
                <Button size="lg" className="w-full sm:w-auto">
                  Explore Catering Services
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/contact?topic=partner">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Become a Catering Partner
                </Button>
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-2 text-xs text-[#777d77]">
              <ShieldCheck className="h-4 w-4 text-[#21865a] shrink-0" />
              <span>
                Fixed transparent pricing · Pay securely via SSLCommerz only after event
                completion
              </span>
            </div>
          </motion.div>

          {/* Editorial Photography Grid */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative grid grid-cols-12 gap-4">
              <div className="col-span-8 overflow-hidden rounded-2xl border border-[#eae8e1] bg-white shadow-[0_18px_45px_rgba(16,43,36,0.10)] aspect-[4/5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85"
                  alt="Elegant luxury catering banquet table spread"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="col-span-4 flex flex-col gap-4">
                <div className="flex-1 overflow-hidden rounded-2xl border border-[#eae8e1] bg-white shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1547573854-74d2a71d0826?auto=format&fit=crop&w=800&q=80"
                    alt="Curated artisanal catering dishes"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="rounded-2xl border border-[#c6a46c]/30 bg-[#173d32] p-4 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-[#c6a46c]">
                    Promise
                  </p>
                  <p className="mt-1.5 font-display text-lg leading-snug">
                    Zero advance deposits. Pay after your event.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
