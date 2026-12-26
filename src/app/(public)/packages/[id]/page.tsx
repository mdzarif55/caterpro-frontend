"use client";

import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Star,
  Store,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, Skeleton } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatBDT, formatDate } from "@/lib/utils";
import type { CateringPackage, FoodCategory, MenuItem } from "@/types";

const FOOD_CATEGORY_ORDER: FoodCategory[] = [
  "Appetizer",
  "Main Course",
  "Dessert",
  "Beverage",
];

export default function PackageDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = useSession();

  const [pkg, setPkg] = useState<CateringPackage | null>(null);
  const [activeImage, setActiveImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking form state
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [eventType, setEventType] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [guestCount, setGuestCount] = useState<number>(50);
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const user = session?.user as { role?: string } | undefined;

  useEffect(() => {
    if (!params?.id) return;
    setLoading(true);
    apiRequest<CateringPackage>(`/packages/${params.id}`)
      .then((res) => {
        setPkg(res.data);
        setActiveImage(res.data.image);
        setEventType(res.data.category?.name || "Private Event");
        setGuestCount(res.data.minimumGuests);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Package not found"))
      .finally(() => setLoading(false));
  }, [params?.id]);

  const groupedMenu = useMemo(() => {
    const groups = new Map<FoodCategory, MenuItem[]>();
    for (const cat of FOOD_CATEGORY_ORDER) groups.set(cat, []);
    for (const item of pkg?.menuItems || []) {
      const list = groups.get(item.foodCategory) || [];
      list.push(item);
      groups.set(item.foodCategory, list);
    }
    return groups;
  }, [pkg?.menuItems]);

  const allImages = useMemo(() => {
    if (!pkg) return [];
    return [pkg.image, ...(pkg.gallery || [])].filter(Boolean);
  }, [pkg]);

  const estimatedTotal = pkg ? pkg.pricePerPerson * (Number(guestCount) || 0) : 0;

  const handleBookClick = () => {
    if (!session?.user) {
      toast.info("Please sign in as a customer to book this package.");
      router.push(`/login?redirect=/packages/${params.id}`);
      return;
    }
    if (user?.role && user.role !== "customer") {
      toast.error("Only customer accounts can submit catering bookings.");
      return;
    }
    setShowBookingForm(true);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkg) return;

    if (guestCount < pkg.minimumGuests) {
      toast.error(`Minimum guest requirement is ${pkg.minimumGuests}.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ id: string }>("/bookings", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          packageId: pkg.id,
          eventType,
          eventDate,
          eventLocation,
          guestCount: Number(guestCount),
          specialInstructions,
        }),
      });
      toast.success("Booking request submitted! Track status in your dashboard.");
      router.push(`/dashboard/customer/bookings/${res.data.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit booking");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <Skeleton className="h-8 w-40" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Skeleton className="lg:col-span-7 aspect-[16/10] w-full" />
          <Skeleton className="lg:col-span-5 h-96 w-full" />
        </div>
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          icon={<UtensilsCrossed className="h-6 w-6" />}
          title="Package unavailable"
          description={error || "The requested catering package could not be found."}
          action={
            <Link href="/packages">
              <Button>Back to Packages</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="bg-[#faf8f3]/40 pb-20">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/packages"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#777d77] hover:text-[#173d32]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catering Services
        </Link>

        {/* Top Editorial Layout */}
        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-3">
            <div className="overflow-hidden rounded-2xl border border-[#eae8e1] bg-white aspect-[16/10] shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImage || pkg.image}
                alt={pkg.name}
                className="h-full w-full object-cover"
              />
            </div>
            {allImages.length > 1 && (
              <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`aspect-square overflow-hidden rounded-xl border-2 cursor-pointer ${
                      activeImage === img ? "border-[#173d32]" : "border-transparent"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt={`${pkg.name} view ${i + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Booking Card */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-[#eae8e1] bg-white p-6 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-[#173d32]/10 text-[#173d32] border-[#173d32]/20">
                  {pkg.category?.name}
                </Badge>
                {pkg.isFeatured && (
                  <Badge className="bg-[#c6a46c]/15 text-[#102b24] border-[#c6a46c]/40">
                    Featured
                  </Badge>
                )}
              </div>

              <h1 className="mt-4 font-display text-3xl leading-tight text-[#102b24]">
                {pkg.name}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-[#777d77]">
                {pkg.description}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-[#eae8e1] bg-[#faf8f3] p-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#777d77]">
                    Price Per Person
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-[#173d32]">
                    {formatBDT(pkg.pricePerPerson)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#777d77]">
                    Minimum Guests
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-2xl font-semibold text-[#252a27]">
                    <Users className="h-5 w-5 text-[#c6a46c]" />
                    {pkg.minimumGuests}
                  </p>
                </div>
              </div>

              {/* Manager Info */}
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#eae8e1] p-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#173d32] text-[#c6a46c]">
                  <Store className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#252a27] truncate">
                    {pkg.manager?.businessName || pkg.manager?.name}
                  </p>
                  <p className="text-xs text-[#777d77] truncate">
                    {pkg.manager?.businessAddress || "Verified CaterPro Partner"}
                  </p>
                </div>
              </div>

              {!showBookingForm ? (
                <div className="mt-6 space-y-3">
                  <Button size="lg" className="w-full" onClick={handleBookClick}>
                    Book This Package
                  </Button>
                  <div className="flex items-start gap-2 rounded-xl bg-emerald-50/70 p-3 text-xs text-emerald-900 border border-emerald-200/70">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#21865a] mt-0.5" />
                    <p>
                      <strong>Pay After Service Completion:</strong> No advance deposit is
                      required. Full payment via SSLCommerz opens only after your event is
                      completed.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="mt-6 space-y-4 border-t border-[#eae8e1] pt-5">
                  <h3 className="font-display text-lg text-[#102b24]">
                    Event Booking Request
                  </h3>

                  <div className="space-y-1.5">
                    <Label htmlFor="eventType">Event Type</Label>
                    <Input
                      id="eventType"
                      required
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      placeholder="e.g., Wedding Reception, Corporate Gala"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="eventDate">
                        <Calendar className="mr-1 inline h-3.5 w-3.5" />
                        Event Date
                      </Label>
                      <Input
                        id="eventDate"
                        type="date"
                        required
                        min={new Date().toISOString().split("T")[0]}
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="guestCount">Guest Count</Label>
                      <Input
                        id="guestCount"
                        type="number"
                        required
                        min={pkg.minimumGuests}
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="eventLocation">
                      <MapPin className="mr-1 inline h-3.5 w-3.5" />
                      Event Venue / Location
                    </Label>
                    <Input
                      id="eventLocation"
                      required
                      value={eventLocation}
                      onChange={(e) => setEventLocation(e.target.value)}
                      placeholder="Full venue address"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="notes">Special Instructions (Optional)</Label>
                    <Textarea
                      id="notes"
                      rows={2}
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      placeholder="Dietary notes, timing, or venue access details..."
                    />
                  </div>

                  <div className="rounded-xl bg-[#faf8f3] border border-[#eae8e1] p-3.5 flex items-center justify-between">
                    <span className="text-xs text-[#777d77]">
                      Estimated Total ({guestCount || 0} × {formatBDT(pkg.pricePerPerson)})
                    </span>
                    <span className="text-lg font-bold text-[#173d32]">
                      {formatBDT(estimatedTotal)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setShowBookingForm(false)}
                      disabled={submitting}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" className="flex-1" disabled={submitting}>
                      {submitting ? "Submitting..." : "Submit Booking Request"}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Complete Included Menu */}
        <section className="mt-14">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
            Included Culinary Experience
          </p>
          <h2 className="mt-1 font-display text-3xl text-[#102b24]">Complete Menu</h2>

          <div className="mt-6 space-y-8">
            {FOOD_CATEGORY_ORDER.map((cat) => {
              const items = groupedMenu.get(cat) || [];
              if (items.length === 0) return null;
              return (
                <div key={cat}>
                  <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[#173d32] border-b border-[#eae8e1] pb-2">
                    <CheckCircle2 className="h-4 w-4 text-[#c6a46c]" />
                    {cat} ({items.length})
                  </h3>
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex gap-4 rounded-xl border border-[#eae8e1] bg-white p-4"
                      >
                        {item.image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-20 w-20 shrink-0 rounded-lg object-cover border border-[#eae8e1]"
                          />
                        )}
                        <div className="min-w-0">
                          <h4 className="font-semibold text-[#252a27]">{item.name}</h4>
                          <p className="mt-1 text-xs leading-relaxed text-[#777d77]">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Additional Info */}
        {pkg.additionalInfo && (
          <section className="mt-12 rounded-2xl border border-[#eae8e1] bg-white p-6">
            <h3 className="font-display text-xl text-[#102b24]">Additional Information</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#777d77]">
              {pkg.additionalInfo}
            </p>
          </section>
        )}

        {/* Genuine Reviews */}
        {pkg.reviews && pkg.reviews.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-2xl text-[#102b24]">Customer Reviews</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {pkg.reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-xl border border-[#eae8e1] bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#173d32]">
                      {review.customerName}
                    </p>
                    <div className="flex items-center gap-0.5 text-[#c6a46c]">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-[#777d77]">{review.comment}</p>
                  <p className="mt-3 text-[11px] text-[#777d77]/80">
                    {formatDate(review.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
