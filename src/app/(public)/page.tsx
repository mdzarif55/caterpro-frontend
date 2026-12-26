import {
  ArrowRight,
  Award,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileCheck2,
  Lock,
  Quote,
  Search,
  ShieldCheck,
  Star,
  Utensils,
} from "lucide-react";
import Link from "next/link";
import { FeaturedPackages } from "@/components/home/featured-packages";
import { HeroSection } from "@/components/home/hero-section";
import { Button } from "@/components/ui/button";
import { serverFetch } from "@/lib/api";
import type { CateringPackage, Category, Review } from "@/types";

const TRUST_INDICATORS = [
  {
    icon: BadgeCheck,
    title: "Verified Catering Partners",
    description: "Every catering business is reviewed and authorized by our team.",
  },
  {
    icon: Utensils,
    title: "Flexible Catering Packages",
    description: "Curated menus across weddings, corporate summits, and private gatherings.",
  },
  {
    icon: FileCheck2,
    title: "Transparent Pricing",
    description: "Fixed per-person pricing with zero hidden fees or surprise quotes.",
  },
  {
    icon: Lock,
    title: "Secure Online Payments",
    description: "Pay via SSLCommerz only after your event is successfully completed.",
  },
];

const FALLBACK_CATEGORIES = [
  {
    name: "Wedding Catering",
    slug: "wedding-catering",
    image:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Corporate Catering",
    slug: "corporate-catering",
    image:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Birthday Catering",
    slug: "birthday-catering",
    image:
      "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Outdoor Catering",
    slug: "outdoor-catering",
    image:
      "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Family Gatherings",
    slug: "family-gatherings",
    image:
      "https://images.unsplash.com/photo-1547573854-74d2a71d0826?auto=format&fit=crop&w=900&q=80",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Search,
    title: "Discover Packages",
    description: "Filter verified catering menus by category, guest minimum, and budget.",
  },
  {
    step: "02",
    icon: ClipboardList,
    title: "Submit Event Details",
    description: "Choose your event date, venue, and guest count for instant fixed pricing.",
  },
  {
    step: "03",
    icon: CalendarCheck,
    title: "Get Booking Confirmed",
    description: "The catering manager reviews and confirms your event request.",
  },
  {
    step: "04",
    icon: Utensils,
    title: "Enjoy Your Event",
    description: "Track live preparation progress through to a seamless culinary service.",
  },
  {
    step: "05",
    icon: CreditCard,
    title: "Pay After Service",
    description: "Complete full payment securely via SSLCommerz once the event is Completed.",
  },
];

const WHY_CHOOSE = [
  {
    icon: ShieldCheck,
    title: "Trusted Catering Businesses",
    description: "Work directly with authorized, accountable hospitality partners.",
  },
  {
    icon: Award,
    title: "Curated Food Packages",
    description: "Complete appetizers, main courses, desserts, and beverages listed upfront.",
  },
  {
    icon: CheckCircle2,
    title: "Transparent Fixed Pricing",
    description: "Server-verified totals calculated strictly as price per person × guests.",
  },
  {
    icon: CalendarCheck,
    title: "Effortless Event Tracking",
    description: "Follow status updates from Confirmed to Preparation, In Progress, and Completed.",
  },
  {
    icon: Lock,
    title: "Protected Post-Service Payment",
    description: "No advance deposits required. Every payment is verified server-side.",
  },
];

export default async function HomePage() {
  const [featuredPackages, categories, testimonials] = await Promise.all([
    serverFetch<CateringPackage[]>("/packages/featured", 30),
    serverFetch<Category[]>("/categories", 60),
    serverFetch<Review[]>("/reviews/testimonials", 60),
  ]);

  const displayCategories =
    categories && categories.length > 0 ? categories.slice(0, 5) : FALLBACK_CATEGORIES;

  return (
    <>
      {/* 1. Hero */}
      <HeroSection />

      {/* 2. Trust Indicators */}
      <section className="border-b border-[#eae8e1] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_INDICATORS.map((item) => (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#faf8f3] text-[#173d32] border border-[#eae8e1]">
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#252a27]">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#777d77]">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Popular Categories */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
              By Occasion
            </p>
            <h2 className="mt-2 font-display text-3xl text-[#102b24] sm:text-4xl">
              Popular Catering Categories
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-[#777d77]">
              Explore packages tailored to the scale, style, and culinary expectations of
              your gathering.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {displayCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/packages?category=${encodeURIComponent(cat.slug)}`}
                className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#eae8e1] bg-[#102b24]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#102b24]/90 via-[#102b24]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="font-display text-lg leading-snug text-white">
                    {cat.name}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#c6a46c]">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Packages (Dynamic from MongoDB) */}
      <FeaturedPackages packages={featuredPackages || []} />

      {/* 5. How CaterPro Works */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
              Seamless Process
            </p>
            <h2 className="mt-2 font-display text-3xl text-[#102b24] sm:text-4xl">
              How CaterPro Works
            </h2>
            <p className="mt-2 text-sm text-[#777d77]">
              From discovering your menu to secure post-event payment, every step is built
              for clarity and peace of mind.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:grid-cols-5">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-[#eae8e1] bg-[#faf8f3]/50 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl text-[#c6a46c]">{item.step}</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#173d32] border border-[#eae8e1]">
                    <item.icon className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="mt-5 text-sm font-semibold text-[#252a27]">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#777d77]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Why Choose CaterPro */}
      <section className="bg-[#faf8f3] py-20 border-t border-[#eae8e1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
                Built for Trust
              </p>
              <h2 className="mt-2 font-display text-3xl text-[#102b24] sm:text-4xl">
                Why Choose CaterPro?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#777d77]">
                We replace endless phone calls, unverified quotes, and advance deposits
                with a structured, transparent marketplace designed for both hosts and
                professional caterers.
              </p>
              <div className="mt-6">
                <Link href="/about">
                  <Button variant="secondary" size="sm">
                    Learn About Our Standards
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {WHY_CHOOSE.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#eae8e1] bg-white p-5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#173d32]/10 text-[#173d32]">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-[#252a27]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#777d77]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Testimonials — ONLY rendered when genuine verified reviews exist */}
      {testimonials && testimonials.length > 0 && (
        <section className="bg-white py-20 border-t border-[#eae8e1]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
                Verified Reviews
              </p>
              <h2 className="mt-2 font-display text-3xl text-[#102b24] sm:text-4xl">
                Words From Our Hosts
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((review) => (
                <div
                  key={review.id}
                  className="flex flex-col rounded-2xl border border-[#eae8e1] bg-[#faf8f3]/40 p-6"
                >
                  <Quote className="h-6 w-6 text-[#c6a46c]/60" />
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-[#252a27]">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                  <div className="mt-6 flex items-center justify-between border-t border-[#eae8e1] pt-4">
                    <div>
                      <p className="text-sm font-semibold text-[#173d32]">
                        {review.customerName}
                      </p>
                      <p className="text-xs text-[#777d77]">{review.packageName}</p>
                    </div>
                    <div className="flex items-center gap-0.5 text-[#c6a46c]">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Catering Partner CTA */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#eae8e1] bg-[#173d32] lg:grid-cols-12">
            <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
                For Catering Businesses
              </p>
              <h2 className="mt-3 font-display text-3xl text-white sm:text-4xl">
                Grow Your Catering Business with CaterPro.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                Connect with customers, showcase your packages with an intuitive menu
                builder, manage bookings effortlessly, and track verified revenue through
                one professional platform.
              </p>
              <div className="mt-8">
                <Link href="/contact?topic=partner">
                  <Button variant="gold" size="lg">
                    Become a Catering Partner
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative min-h-[260px] lg:col-span-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1000&q=80"
                alt="Professional catering chef preparing dishes"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 9. Final CTA */}
      <section className="bg-[#faf8f3] py-20 border-t border-[#eae8e1]">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
            Plan With Confidence
          </p>
          <h2 className="mt-3 font-display text-3xl text-[#102b24] sm:text-5xl">
            Ready to elevate your next event?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-[#777d77] sm:text-base">
            Browse curated menus from trusted catering partners or ask CaterPro Assistant
            for personalized recommendations based on your guest count and budget.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/packages">
              <Button size="lg" className="w-full sm:w-auto">
                Explore Catering Services
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                Create Free Account
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
